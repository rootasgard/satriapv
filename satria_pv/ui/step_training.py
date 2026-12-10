"""Step 4: Anti-leakage ensemble training, Table 3.1 benchmark, RFECV, Faiman & Arrhenius models & diagnostics."""

import numpy as np
import pandas as pd
import plotly.graph_objects as go
from plotly.subplots import make_subplots
import streamlit as st

from satria_pv.services.analysis_service import execute_full_analysis


def run_training_pipeline() -> None:
    """Execute end-to-end ML training & prescriptive material generation."""
    arch = st.session_state.training_architecture
    om_data = st.session_state.open_meteo_data

    if arch == "ensemble":
        effective_source = "open-meteo" if om_data else ("nasa-power" if st.session_state.nasa_data else "open-meteo")
    else:
        effective_source = arch

    start_date = (
        str(st.session_state.nasa_start)
        if effective_source == "nasa-power"
        else str(st.session_state.open_meteo_start)
    )
    end_date = (
        str(st.session_state.nasa_end)
        if effective_source == "nasa-power"
        else str(st.session_state.open_meteo_end)
    )

    bmkg_rows = (st.session_state.bmkg_data or {}).get("rows")
    bmkg_adm4 = st.session_state.get("bmkg_adm4") or None

    st.session_state.analysis_error = None
    with st.status("Melatih Two-Stage Calibrated Ensemble (XGBoost, LightGBM, TabNet, Optuna)...", expanded=True) as status:
        try:
            st.write("1. Mengambil data iklim, isolasi malam, dan ekstraksi fitur Faiman serta Arrhenius...")
            result = execute_full_analysis(
                latitude=st.session_state.selected_lat,
                longitude=st.session_state.selected_lon,
                region_name=st.session_state.selected_name,
                start_date=start_date,
                end_date=end_date,
                offline_mode=bool(st.session_state.offline_mode),
                source=effective_source,
                n_trials=int(st.session_state.n_trials),
                physics_params=st.session_state.physics_params,
                bmkg_rows=bmkg_rows,
                bmkg_adm4=bmkg_adm4,
            )
            st.write("2. Seleksi fitur RFECV, benchmark Tabel 3.1, XAI (SHAP/LIME), Energy Yield, dan kebijakan...")
            st.session_state.analysis_result = result
            tm = result.get("training_metrics", {})
            best_p = tm.get("best_xgb_params", {})
            history = list(st.session_state.get("training_history", []))
            history.append({
                "Run": len(history) + 1,
                "ID": tm.get("run_id", "-"),
                "Sumber": result.get("physics_provenance", {}).get("source_mode", effective_source),
                "Trials": tm.get("n_trials", int(st.session_state.n_trials)),
                "R2 Holdout": tm.get("r2_score"),
                "RMSE Holdout": tm.get("rmse"),
                "LR Optuna": best_p.get("learning_rate"),
                "Depth": best_p.get("max_depth"),
                "Trees": best_p.get("n_estimators"),
                "Durasi (detik)": tm.get("training_duration_sec"),
            })
            st.session_state.training_history = history
            status.update(label="Pelatihan model dan preskripsi selesai.", state="complete", expanded=False)
        except Exception as exc:
            st.session_state.analysis_error = str(exc)
            status.update(label="Pelatihan model gagal.", state="error", expanded=True)


def _render_model_benchmark_table(metrics: dict) -> None:
    table_rows = metrics.get("model_comparison_table", [])
    if not table_rows:
        return

    st.markdown("### Perbandingan performa model pada holdout kronologis 30% (Tabel 3.1)")
    split_info = metrics.get("split_protocol", {})
    st.caption(
        f"Partisi bebas data leakage: Inner Train {split_info.get('inner_train_rows', 0)} baris, "
        f"Inner Validation {split_info.get('inner_val_rows', 0)} baris, "
        f"Holdout Test {split_info.get('holdout_test_rows', 0)} baris."
    )

    df_bench = pd.DataFrame(table_rows)
    c_tbl, c_fig = st.columns([1.2, 1])
    with c_tbl:
        st.dataframe(
            df_bench.rename(
                columns={
                    "model": "Model",
                    "split": "Partisi",
                    "r2_score": "R2",
                    "mae": "MAE",
                    "rmse": "RMSE",
                }
            ),
            use_container_width=True,
            hide_index=True,
        )
    with c_fig:
        fig_cmp = go.Figure(
            data=[
                go.Bar(
                    x=df_bench["model"],
                    y=df_bench["rmse"],
                    marker_color=["#64748b", "#3776AB", "#38bdf8", "#a855f7", "#FFD43B"][: len(df_bench)],
                    text=[f"{v:.5f}" for v in df_bench["rmse"]],
                    textposition="outside",
                )
            ]
        )
        fig_cmp.update_layout(
            title="Model mana yang memiliki RMSE terendah pada holdout 30%?",
            yaxis_title="RMSE (%/tahun)",
            height=290,
            template="plotly_dark",
            margin=dict(l=20, r=20, t=45, b=35),
        )
        st.plotly_chart(fig_cmp, use_container_width=True)


def _render_feature_selection_and_isolation(metrics: dict, isolation: dict) -> None:
    fs = metrics.get("feature_selection", {})
    pearson = fs.get("pearson_correlations", [])
    selected = fs.get("rfecv_selected_features", [])

    st.markdown("### Seleksi fitur (Pearson dan RFECV) serta isolasi siang-malam")
    c_fs, c_iso = st.columns([1.4, 1])

    with c_fs:
        if pearson:
            df_p = pd.DataFrame(pearson)
            colors = ["#FFD43B" if f in selected else "#475569" for f in df_p["feature"]]
            fig_p = go.Figure(
                data=[
                    go.Bar(
                        y=df_p["feature"][::-1],
                        x=df_p["pearson_r"][::-1],
                        orientation="h",
                        marker_color=colors[::-1],
                        text=[f"{v:+.3f}" for v in df_p["pearson_r"][::-1]],
                        textposition="auto",
                    )
                ]
            )
            fig_p.update_layout(
                title="Korelasi Pearson fitur terhadap Target_PLR (kuning = lolos RFECV)",
                xaxis_title="Koefisien korelasi Pearson (r)",
                height=310,
                template="plotly_dark",
                margin=dict(l=20, r=20, t=45, b=25),
            )
            st.plotly_chart(fig_p, use_container_width=True)
        st.caption(f"Fitur terpilih RFECV (70% train only): {', '.join(selected)}")

    with c_iso:
        st.markdown(
            f"""
            <div class="satria-card">
                <h4>Isolasi periode siang dan malam (GHI &gt; 0, SZA &lt; 90°)</h4>
                <p>Total rekaman: <strong>{isolation.get('total_rows', 0)}</strong></p>
                <p>Rekaman siang hari aktif: <strong>{isolation.get('daytime_rows', 0)}</strong></p>
                <p>Rekaman malam terisolasi: <strong>{isolation.get('nighttime_isolated_rows', 0)}</strong></p>
                <p>Rata-rata GHI siang: <strong>{isolation.get('daytime_avg_ghi', 0)} W/m²</strong></p>
                <p>Rata-rata Tm siang: <strong>{isolation.get('daytime_avg_tm_c', 0)} °C</strong></p>
            </div>
            """,
            unsafe_allow_html=True,
        )


def _render_faiman_and_arrhenius_section(result: dict) -> None:
    chart_data = result.get("chart_data", [])
    summary = result.get("spatial_temporal_summary", {})
    provenance = result.get("physics_provenance", {})
    pp = provenance.get("physics_params", {})
    faiman_diag = result.get("faiman_linear_diagnostics", {})
    if not chart_data:
        return

    df = pd.DataFrame(chart_data)
    if "Delta_T_Faiman" not in df.columns and {"Tm_Faiman", "Ta"} <= set(df.columns):
        df["Delta_T_Faiman"] = (df["Tm_Faiman"] - df["Ta"]).round(2)

    st.markdown("### Model termofisika Faiman dan kinetika Arrhenius")
    st.caption(
        f"Sumber parameter: {pp.get('calibration_source', 'Simulasi Parameter Literatur')} · "
        f"Mode data: {provenance.get('source_mode', '')}"
    )

    s1, s2, s3, s4 = st.columns(4)
    s1.metric("Rata-rata UV-B", f"{summary.get('avg_uvb_radiation', 0)} kJ/m²")
    s2.metric("Suhu modul rata-rata (Tm)", f"{summary.get('avg_module_temp', 0)} °C")
    s3.metric("Puncak Tm Faiman", f"{df['Tm_Faiman'].max():.1f} °C")
    s4.metric("Rata-rata kinetik k", f"{df['Degradation_Rate_k'].mean():.2e}")

    t_faiman, t_arrhenius, t_table = st.tabs([
        "Grafik model Faiman (Tm)",
        "Grafik model Arrhenius (k)",
        "Tabel data perhitungan",
    ])

    with t_faiman:
        u0 = pp.get("faiman_u0", 25.0)
        u1 = pp.get("faiman_u1", 6.84)
        st.latex(
            rf"T_m = T_a + \frac{{GHI}}{{U_0 + U_1 \cdot v}} \quad (U_0 = {u0}\ \text{{W/m}}^2\text{{K}},\ U_1 = {u1}\ \text{{W}}\cdot\text{{s/m}}^3\text{{K}})"
        )
        st.caption(
            f"Diagnostik linier Persamaan 2.2 (siang hari GHI > 50 W/m²): "
            f"slope={faiman_diag.get('linear_slope', 1.0)}, intercept={faiman_diag.get('linear_intercept', 0.0)} "
            f"({faiman_diag.get('daytime_samples', 0)} sampel)."
        )
        col_f1, col_f2 = st.columns(2)

        with col_f1:
            fig_faiman_ts = make_subplots(specs=[[{"secondary_y": True}]])
            fig_faiman_ts.add_trace(
                go.Scatter(x=df["timestamp"], y=df["Ta"], name="Suhu ambien Ta (°C)", line=dict(color="#38bdf8")),
                secondary_y=False,
            )
            fig_faiman_ts.add_trace(
                go.Scatter(x=df["timestamp"], y=df["Tm_Faiman"], name="Suhu modul Tm (°C)", line=dict(color="#f43f5e", width=2.4)),
                secondary_y=False,
            )
            if "Delta_T_Faiman" in df.columns:
                fig_faiman_ts.add_trace(
                    go.Bar(x=df["timestamp"], y=df["Delta_T_Faiman"], name="Kenaikan termal ΔT (°C)", marker_color="#FFD43B", opacity=0.35),
                    secondary_y=True,
                )
            fig_faiman_ts.update_layout(
                title="Bagaimana suhu modul Faiman (Tm) naik di atas suhu udara (Ta)?",
                height=350,
                template="plotly_dark",
                hovermode="x unified",
                margin=dict(l=20, r=20, t=45, b=25),
                legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="right", x=1),
            )
            fig_faiman_ts.update_yaxes(title_text="Suhu (°C)", secondary_y=False)
            fig_faiman_ts.update_yaxes(title_text="Kenaikan termal ΔT (°C)", secondary_y=True)
            st.plotly_chart(fig_faiman_ts, use_container_width=True)

        with col_f2:
            wind_vals = df["wind_speed"] if "wind_speed" in df.columns else pd.Series([2.0] * len(df))
            fig_faiman_sc = go.Figure(
                data=[
                    go.Scatter(
                        x=df["GHI"],
                        y=df["Delta_T_Faiman"] if "Delta_T_Faiman" in df.columns else (df["Tm_Faiman"] - df["Ta"]),
                        mode="markers",
                        marker=dict(
                            size=7,
                            color=wind_vals,
                            colorscale="Viridis",
                            showscale=True,
                            colorbar=dict(title="Angin (m/s)"),
                            opacity=0.82,
                        ),
                        text=[f"Tm={tm:.1f}°C | v={v:.2f} m/s" for tm, v in zip(df["Tm_Faiman"], wind_vals)],
                        hovertemplate="GHI: %{x:.1f} W/m²<br>ΔT: %{y:.2f} °C<br>%{text}<extra></extra>",
                    )
                ]
            )
            fig_faiman_sc.update_layout(
                title="Bagaimana GHI dan kecepatan angin memengaruhi ΔT modul Faiman?",
                xaxis_title="GHI (W/m²)",
                yaxis_title="ΔT = Tm - Ta (°C)",
                height=350,
                template="plotly_dark",
                margin=dict(l=20, r=20, t=45, b=25),
            )
            st.plotly_chart(fig_faiman_sc, use_container_width=True)

    with t_arrhenius:
        ea = pp.get("activation_energy_ev", 0.45)
        a_val = pp.get("freq_factor_a", 1.25e-3)
        p_exp = pp.get("uv_exponent_p", 1.0)
        q_exp = pp.get("rh_exponent_q", 0.5)
        st.latex(
            rf"k = A \cdot (D_{{UV}})^{{{p_exp}}} \cdot (RH_{{eff}})^{{{q_exp}}} \cdot \exp\left(\frac{{-E_a}}{{k_B \cdot (T_m + 273.15)}}\right) \quad (E_a = {ea}\ \text{{eV}},\ A = {a_val:.2e})"
        )
        col_a1, col_a2 = st.columns(2)

        with col_a1:
            fig_arr_ts = make_subplots(specs=[[{"secondary_y": True}]])
            fig_arr_ts.add_trace(
                go.Scatter(
                    x=df["timestamp"],
                    y=df["Degradation_Rate_k"],
                    name="Laju degradasi Arrhenius k",
                    line=dict(color="#f59e0b", width=2.2),
                    fill="tozeroy",
                    fillcolor="rgba(245, 158, 11, 0.16)",
                ),
                secondary_y=False,
            )
            if "Cumulative_UV_Dose" in df.columns:
                fig_arr_ts.add_trace(
                    go.Scatter(
                        x=df["timestamp"],
                        y=df["Cumulative_UV_Dose"],
                        name="Dosis UV kumulatif (MJ/m²)",
                        line=dict(color="#a855f7", width=2),
                    ),
                    secondary_y=True,
                )
            fig_arr_ts.update_layout(
                title="Bagaimana laju degradasi Arrhenius (k) terakumulasi bersama dosis UV?",
                height=350,
                template="plotly_dark",
                hovermode="x unified",
                margin=dict(l=20, r=20, t=45, b=25),
                legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="right", x=1),
            )
            fig_arr_ts.update_yaxes(title_text="Laju degradasi k", secondary_y=False)
            fig_arr_ts.update_yaxes(title_text="Dosis UV kumulatif (MJ/m²)", secondary_y=True)
            st.plotly_chart(fig_arr_ts, use_container_width=True)

        with col_a2:
            fig_arr_sc = go.Figure(
                data=[
                    go.Scatter(
                        x=df["Tm_Faiman"],
                        y=df["Degradation_Rate_k"],
                        mode="markers",
                        marker=dict(
                            size=7,
                            color=df["UV_B"],
                            colorscale="Plasma",
                            showscale=True,
                            colorbar=dict(title="UV-B (W/m²)"),
                            opacity=0.85,
                        ),
                        text=[f"UV-B={uv:.3f} W/m² | RH={rh:.0f}%" for uv, rh in zip(df["UV_B"], df["RH"])],
                        hovertemplate="Tm: %{x:.1f} °C<br>k: %{y:.2e}<br>%{text}<extra></extra>",
                    )
                ]
            )
            fig_arr_sc.update_layout(
                title="Bagaimana suhu modul (Tm) dan UV-B memengaruhi laju kinetika k?",
                xaxis_title="Temperatur modul Faiman Tm (°C)",
                yaxis_title="Laju degradasi Arrhenius k",
                height=350,
                template="plotly_dark",
                margin=dict(l=20, r=20, t=45, b=25),
            )
            st.plotly_chart(fig_arr_sc, use_container_width=True)

    with t_table:
        preferred_cols = [
            "timestamp",
            "is_daytime",
            "GHI",
            "DNI",
            "DHI",
            "Ta",
            "wind_speed",
            "RH",
            "RH_eff",
            "UV_B",
            "SZA",
            "Tm_Faiman",
            "Delta_T_Faiman",
            "Degradation_Rate_k",
            "Cumulative_UV_Dose",
            "Actual_PLR",
            "Predicted_PLR",
            "Residual_Error",
        ]
        display_cols = [c for c in preferred_cols if c in df.columns and df[c].notna().any()]
        calc_df = df[display_cols].copy()

        st.caption(
            f"{len(calc_df)} baris perhitungan termofisika Faiman, kinetika Arrhenius, SZA astronomis, dan validasi PLR."
        )
        csv_bytes = calc_df.to_csv(index=False).encode("utf-8")
        st.download_button(
            label="Unduh tabel perhitungan (CSV)",
            data=csv_bytes,
            file_name="satria_pv_faiman_arrhenius_calculations.csv",
            mime="text/csv",
        )
        st.dataframe(calc_df, use_container_width=True, height=340)


def _render_diagnostics(result: dict) -> None:
    chart_data = result.get("chart_data", [])
    if not chart_data:
        return
    df = pd.DataFrame(chart_data)

    st.markdown("### Diagnostik pelatihan model (holdout 30%)")

    valid_climate = df.dropna(subset=["GHI", "Ta"])
    if not valid_climate.empty:
        fig_hex = go.Figure()
        fig_hex.add_trace(
            go.Histogram2dContour(
                x=valid_climate["GHI"],
                y=valid_climate["Ta"],
                colorscale="YlOrRd",
                ncontours=14,
                colorbar=dict(title="Densitas"),
                name="Kepadatan",
            )
        )
        fig_hex.add_trace(
            go.Scatter(
                x=valid_climate["GHI"],
                y=valid_climate["Ta"],
                mode="markers",
                marker=dict(size=4, color="#38bdf8", opacity=0.45),
                name="Titik observasi",
            )
        )
        fig_hex.update_layout(
            title="Kepadatan kombinasi GHI dan suhu udara ambien (Ta)",
            xaxis_title="Global Horizontal Irradiance (W/m²)",
            yaxis_title="Suhu udara ambien (°C)",
            height=350,
            template="plotly_dark",
            margin=dict(l=30, r=20, t=45, b=30),
        )
        st.plotly_chart(fig_hex, use_container_width=True)

    val_df = df.dropna(subset=["Actual_PLR", "Predicted_PLR"]).copy()
    if not val_df.empty:
        val_df["Residual"] = val_df["Actual_PLR"] - val_df["Predicted_PLR"]
        col_left, col_right = st.columns(2)

        with col_left:
            residuals = val_df["Residual"].values
            nbins = min(15, max(5, int(np.sqrt(len(residuals)))))
            fig_res = go.Figure()
            fig_res.add_trace(
                go.Histogram(
                    x=residuals,
                    nbinsx=nbins,
                    name="Residual error",
                    marker_color="#FFD43B",
                    opacity=0.82,
                )
            )
            if len(residuals) > 2 and np.std(residuals) > 0:
                xs = np.linspace(residuals.min(), residuals.max(), 80)
                mu, sigma = float(np.mean(residuals)), float(np.std(residuals))
                bin_width = (residuals.max() - residuals.min()) / nbins
                gauss = (
                    np.exp(-0.5 * ((xs - mu) / sigma) ** 2)
                    / (sigma * np.sqrt(2 * np.pi))
                    * len(residuals)
                    * bin_width
                )
                fig_res.add_trace(
                    go.Scatter(x=xs, y=gauss, mode="lines", name="Kurva Gaussian", line=dict(color="#38bdf8", width=2))
                )
            fig_res.update_layout(
                title="Distribusi residual error (Actual - Predicted) dibanding kurva normal",
                xaxis_title="Residual error (%/tahun)",
                yaxis_title="Frekuensi",
                height=340,
                template="plotly_dark",
                margin=dict(l=25, r=20, t=45, b=30),
            )
            st.plotly_chart(fig_res, use_container_width=True)

        with col_right:
            min_v = float(min(val_df["Actual_PLR"].min(), val_df["Predicted_PLR"].min()))
            max_v = float(max(val_df["Actual_PLR"].max(), val_df["Predicted_PLR"].max()))
            fig_scatter = go.Figure()
            fig_scatter.add_trace(
                go.Scatter(
                    x=val_df["Actual_PLR"],
                    y=val_df["Predicted_PLR"],
                    mode="markers",
                    name="Holdout 30%",
                    marker=dict(color="#10b981", size=7, opacity=0.8),
                )
            )
            fig_scatter.add_trace(
                go.Scatter(
                    x=[min_v, max_v],
                    y=[min_v, max_v],
                    mode="lines",
                    name="Garis ideal (y = x)",
                    line=dict(color="#FFD43B", dash="dash"),
                )
            )
            fig_scatter.update_layout(
                title="Seberapa dekat Predicted PLR terhadap Actual PLR?",
                xaxis_title="Actual PLR (%/tahun)",
                yaxis_title="Predicted PLR (%/tahun)",
                height=340,
                template="plotly_dark",
                margin=dict(l=25, r=20, t=45, b=30),
            )
            st.plotly_chart(fig_scatter, use_container_width=True)


def render_training_step() -> None:
    """Render Step 4: Model Training dashboard."""
    st.subheader("Pelatihan model machine learning, Faiman, dan Arrhenius")

    result = st.session_state.analysis_result
    has_step2_data = bool(st.session_state.open_meteo_data or st.session_state.nasa_data)

    if not result:
        if not has_step2_data and not st.session_state.offline_mode:
            st.warning(
                "Data Step 2 (Dataset spasial) belum diambil. Ambil data NASA POWER atau Open-Meteo di Step 2, "
                "atau aktifkan Mode simulasi fisis offline di sidebar untuk melatih langsung."
            )

        c1, c2 = st.columns(2)
        with c1:
            st.markdown(
                """
                <div class="satria-card">
                    <h4>Tahap 1: Termofisika, seleksi fitur, dan multi-model stacking</h4>
                    <ul>
                        <li>Model Faiman dan Arrhenius mengekstrak suhu modul Tm serta laju kinetika k.</li>
                        <li>Seleksi fitur Pearson dan RFECV dijalankan eksklusif pada partisi training 70%.</li>
                        <li>Tiga arsitektur pembanding: XGBoost, LightGBM, dan TabNet (Sparsemax).</li>
                    </ul>
                </div>
                """,
                unsafe_allow_html=True,
            )
        with c2:
            st.markdown(
                """
                <div class="satria-card">
                    <h4>Tahap 2: Site-adaptation BMKG dan holdout 30%</h4>
                    <p>Optuna TPE mencari parameter pada sub-validasi internal (56/14) tanpa menyentuh holdout 30%, kemudian dilakukan kalibrasi in-situ BMKG bila tersedia.</p>
                </div>
                """,
                unsafe_allow_html=True,
            )

        if st.button("Latih model ensemble", type="primary"):
            run_training_pipeline()
            st.rerun()
        return

    metrics = result.get("training_metrics", {})
    weights = metrics.get("ensemble_weights", {})
    provenance = result.get("physics_provenance", {})

    top_col, btn_col = st.columns([4, 1])
    with top_col:
        st.caption(
            f"Run ID: {provenance.get('run_id', '-')} · Durasi: {provenance.get('training_duration_sec', '-')} dtk · "
            f"Kalibrasi: {provenance.get('bmkg_calibration_status', '')}"
        )
    with btn_col:
        if st.button("Latih ulang", use_container_width=True):
            run_training_pipeline()
            st.rerun()

    st.info(
        "Catatan data BMKG: API terbuka BMKG menyediakan prakiraan cuaca per 3 jam untuk 3 hari ke depan (suhu, RH, angin, tutupan awan) di tingkat desa/kelurahan (ADM4), tanpa arsip historis atau sensor GHI/UV langsung. "
        "Anda dapat memilih BMKG sebagai sumber pelatihan langsung (iradiansi dihitung dari SZA astronomis dan tutupan awan Kasten-Czeplak) atau memakainya untuk kalibrasi Stage-2 terhadap Open-Meteo/NASA POWER."
    )

    m1, m2, m3, m4, m5, m6 = st.columns(6)
    r2_val = metrics.get("r2_score")
    m1.metric("R² Holdout", f"{r2_val:.4f}" if isinstance(r2_val, (int, float)) else "N/A")
    m2.metric("MAE Holdout", f"{metrics.get('mae', 0):.5f}")
    m3.metric("RMSE Holdout", f"{metrics.get('rmse', 0):.5f}")
    m4.metric("Bobot XGBoost", f"{weights.get('xgboost_wA', 0):.3f}")
    m5.metric("Bobot LightGBM", f"{weights.get('lightgbm_wB', 0):.3f}")
    m6.metric("Bobot TabNet", f"{weights.get('tabnet_wC', 0):.3f}")

    # Dynamic Training Run History & Optuna Trial Exploration
    history = st.session_state.get("training_history", [])
    optuna_trials = metrics.get("optuna_trials_history", [])
    if history or optuna_trials:
        h_col, o_col = st.columns(2)
        with h_col:
            if history:
                st.markdown("#### Riwayat eksekusi pelatihan dinamis")
                st.dataframe(pd.DataFrame(history), use_container_width=True, hide_index=True)
        with o_col:
            if optuna_trials:
                st.markdown("#### Trial optimasi Optuna TPE (run aktif)")
                st.dataframe(pd.DataFrame(optuna_trials), use_container_width=True, hide_index=True)

    _render_model_benchmark_table(metrics)
    _render_feature_selection_and_isolation(metrics, result.get("daytime_isolation_summary", {}))

    loss_hist = metrics.get("loss_history", [])
    if loss_hist:
        fig_loss = go.Figure(
            data=[
                go.Scatter(
                    x=[f"Iter {i + 1}" for i in range(len(loss_hist))],
                    y=loss_hist,
                    mode="lines+markers",
                    line=dict(color="#FFD43B", width=2.5),
                    marker=dict(size=7, color="#3776AB"),
                    name="Sub-validation RMSE",
                )
            ]
        )
        fig_loss.update_layout(
            title="Penurunan RMSE sub-validasi XGBoost selama iterasi pelatihan",
            xaxis_title="Sampel iterasi pelatihan",
            yaxis_title="RMSE",
            height=290,
            template="plotly_dark",
            margin=dict(l=25, r=20, t=45, b=25),
        )
        st.plotly_chart(fig_loss, use_container_width=True)

    _render_faiman_and_arrhenius_section(result)
    _render_diagnostics(result)

    if st.button("Buka hasil preskriptif dan 3D SHJ", type="primary"):
        st.session_state.active_menu = "prescriptive"
        st.rerun()
