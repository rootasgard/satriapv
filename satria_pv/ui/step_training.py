"""Step 4: On-demand Two-Stage Ensemble training, Faiman & Arrhenius models, calculation table & diagnostics."""

import numpy as np
import pandas as pd
import plotly.graph_objects as go
from plotly.subplots import make_subplots
import streamlit as st

from satria_pv.services.analysis_service import execute_full_analysis
from satria_pv.services.physics_engine import (
    ACTIVATION_ENERGY_EV,
    FAIMAN_U0,
    FAIMAN_U1,
    FREQ_FACTOR_A,
)


def run_training_pipeline() -> None:
    """Execute end-to-end ML training & prescriptive material generation."""
    arch = st.session_state.training_architecture
    om_data = st.session_state.open_meteo_data

    if arch == "ensemble":
        effective_source = "open-meteo" if om_data else "nasa-power"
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

    st.session_state.analysis_error = None
    with st.status("Melatih Two-Stage Calibrated Ensemble (XGBoost + LightGBM + Optuna)...", expanded=True) as status:
        try:
            st.write("1. Mengambil data iklim & menghitung fitur termofisika Faiman/Arrhenius...")
            result = execute_full_analysis(
                latitude=st.session_state.selected_lat,
                longitude=st.session_state.selected_lon,
                region_name=st.session_state.selected_name,
                start_date=start_date,
                end_date=end_date,
                offline_mode=bool(st.session_state.offline_mode),
                source=effective_source,
                n_trials=int(st.session_state.n_trials),
            )
            st.write("2. Kalibrasi Optuna, perhitungan XAI (SHAP/LIME), Energy Yield & Policy...")
            st.session_state.analysis_result = result
            status.update(label="Pelatihan Model & Preskripsi Selesai!", state="complete", expanded=False)
        except Exception as exc:
            st.session_state.analysis_error = str(exc)
            status.update(label="Pelatihan Model Gagal", state="error", expanded=True)


def _render_faiman_and_arrhenius_section(result: dict) -> None:
    chart_data = result.get("chart_data", [])
    summary = result.get("spatial_temporal_summary", {})
    if not chart_data:
        return

    df = pd.DataFrame(chart_data)
    if "Delta_T_Faiman" not in df.columns and {"Tm_Faiman", "Ta"} <= set(df.columns):
        df["Delta_T_Faiman"] = (df["Tm_Faiman"] - df["Ta"]).round(2)

    st.markdown("### ⚗️ Model Termofisika Faiman & Kinetika Arrhenius + Tabel Perhitungan")

    s1, s2, s3, s4 = st.columns(4)
    s1.metric("Rata-rata UV-B", f"{summary.get('avg_uvb_radiation', 0)} kJ/m²")
    s2.metric("Suhu Modul Rata-rata (Tm)", f"{summary.get('avg_module_temp', 0)} °C")
    s3.metric("Puncak Tm Faiman", f"{df['Tm_Faiman'].max():.1f} °C")
    s4.metric("Rata-rata Kinetik k", f"{df['Degradation_Rate_k'].mean():.2e}")

    t_faiman, t_arrhenius, t_table = st.tabs([
        "🔥 Grafik Model Faiman (Tm)",
        "☢️ Grafik Model Arrhenius (k)",
        "📋 Tabel Data Perhitungan Faiman & Arrhenius",
    ])

    with t_faiman:
        st.latex(
            rf"T_m = T_a + \frac{{GHI}}{{U_0 + U_1 \cdot v}} \quad (U_0 = {FAIMAN_U0}\ \text{{W/m}}^2\text{{K}},\ U_1 = {FAIMAN_U1}\ \text{{W}}\cdot\text{{s/m}}^3\text{{K}})"
        )
        col_f1, col_f2 = st.columns(2)

        with col_f1:
            fig_faiman_ts = make_subplots(specs=[[{"secondary_y": True}]])
            fig_faiman_ts.add_trace(
                go.Scatter(x=df["timestamp"], y=df["Ta"], name="Suhu Ambien Ta (°C)", line=dict(color="#38bdf8")),
                secondary_y=False,
            )
            fig_faiman_ts.add_trace(
                go.Scatter(x=df["timestamp"], y=df["Tm_Faiman"], name="Suhu Modul Faiman Tm (°C)", line=dict(color="#f43f5e", width=2.4)),
                secondary_y=False,
            )
            if "Delta_T_Faiman" in df.columns:
                fig_faiman_ts.add_trace(
                    go.Bar(x=df["timestamp"], y=df["Delta_T_Faiman"], name="ΔT = Tm - Ta (°C)", marker_color="#FFD43B", opacity=0.35),
                    secondary_y=True,
                )
            fig_faiman_ts.update_layout(
                title="Runtun Waktu Temperatur Modul Faiman (Tm) vs Ambien (Ta)",
                height=350,
                template="plotly_dark",
                hovermode="x unified",
                margin=dict(l=20, r=20, t=45, b=25),
                legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="right", x=1),
            )
            fig_faiman_ts.update_yaxes(title_text="Suhu (°C)", secondary_y=False)
            fig_faiman_ts.update_yaxes(title_text="Kenaikan Termal ΔT (°C)", secondary_y=True)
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
                title="Korelasi Faiman: Iradiansi GHI vs Kenaikan Suhu Modul (ΔT)",
                xaxis_title="GHI (W/m²)",
                yaxis_title="ΔT = Tm - Ta (°C)",
                height=350,
                template="plotly_dark",
                margin=dict(l=20, r=20, t=45, b=25),
            )
            st.plotly_chart(fig_faiman_sc, use_container_width=True)

    with t_arrhenius:
        st.latex(
            rf"k = A \cdot \exp\left(\frac{{-E_a}}{{k_B \cdot (T_m + 273.15)}}\right) \cdot [UV\_B] \quad (E_a = {ACTIVATION_ENERGY_EV}\ \text{{eV}},\ A = {FREQ_FACTOR_A:.2e})"
        )
        col_a1, col_a2 = st.columns(2)

        with col_a1:
            fig_arr_ts = make_subplots(specs=[[{"secondary_y": True}]])
            fig_arr_ts.add_trace(
                go.Scatter(
                    x=df["timestamp"],
                    y=df["Degradation_Rate_k"],
                    name="Laju Degradasi Arrhenius k",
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
                        name="Dosis UV Kumulatif (MJ/m²)",
                        line=dict(color="#a855f7", width=2),
                    ),
                    secondary_y=True,
                )
            fig_arr_ts.update_layout(
                title="Runtun Waktu Laju Kinetika Arrhenius (k) & Dosis UV Kumulatif",
                height=350,
                template="plotly_dark",
                hovermode="x unified",
                margin=dict(l=20, r=20, t=45, b=25),
                legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="right", x=1),
            )
            fig_arr_ts.update_yaxes(title_text="Laju Degradasi k", secondary_y=False)
            fig_arr_ts.update_yaxes(title_text="Dosis UV Kumulatif (MJ/m²)", secondary_y=True)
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
                        text=[f"UV-B={uv:.3f} W/m²" for uv in df["UV_B"]],
                        hovertemplate="Tm: %{x:.1f} °C<br>k: %{y:.2e}<br>%{text}<extra></extra>",
                    )
                ]
            )
            fig_arr_sc.update_layout(
                title="Kurva Kinetika Arrhenius: Temperatur Modul (Tm) vs Laju k",
                xaxis_title="Temperatur Modul Faiman Tm (°C)",
                yaxis_title="Laju Degradasi Arrhenius k",
                height=350,
                template="plotly_dark",
                margin=dict(l=20, r=20, t=45, b=25),
            )
            st.plotly_chart(fig_arr_sc, use_container_width=True)

    with t_table:
        preferred_cols = [
            "timestamp",
            "GHI",
            "Ta",
            "wind_speed",
            "RH",
            "UV_B",
            "Tm_Faiman",
            "Delta_T_Faiman",
            "Degradation_Rate_k",
            "Cumulative_UV_Dose",
            "SZA",
            "Actual_PLR",
            "Predicted_PLR",
            "Residual_Error",
        ]
        display_cols = [c for c in preferred_cols if c in df.columns]
        calc_df = df[display_cols].copy()

        st.caption(
            f"Menampilkan {len(calc_df)} baris hasil perhitungan termofisika Faiman & kinetika Arrhenius serta validasi PLR."
        )
        csv_bytes = calc_df.to_csv(index=False).encode("utf-8")
        st.download_button(
            label="⬇ Unduh Tabel Perhitungan Faiman & Arrhenius (CSV)",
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

    st.markdown("### 🔬 Diagnostik Model Training")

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
                name="Titik Observasi",
            )
        )
        fig_hex.update_layout(
            title="Distribusi Kepadatan Iklim: GHI vs Suhu Ambien (Ta)",
            xaxis_title="Global Horizontal Irradiance (W/m²)",
            yaxis_title="Suhu Udara Ambien (°C)",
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
                    name="Residual Error",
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
                title="Histogram Residual Error (Actual - Predicted)",
                xaxis_title="Residual Error (%/tahun)",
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
                    name="Validasi 30% Split",
                    marker=dict(color="#10b981", size=7, opacity=0.8),
                )
            )
            fig_scatter.add_trace(
                go.Scatter(
                    x=[min_v, max_v],
                    y=[min_v, max_v],
                    mode="lines",
                    name="Garis Ideal (y = x)",
                    line=dict(color="#FFD43B", dash="dash"),
                )
            )
            fig_scatter.update_layout(
                title="Actual vs Predicted Power Loss Rate (PLR)",
                xaxis_title="Actual PLR (%/tahun)",
                yaxis_title="Predicted PLR (%/tahun)",
                height=340,
                template="plotly_dark",
                margin=dict(l=25, r=20, t=45, b=30),
            )
            st.plotly_chart(fig_scatter, use_container_width=True)


def render_training_step() -> None:
    """Render Step 4: Model Training dashboard."""
    st.subheader("🤖 On-Demand Machine Learning, Faiman & Arrhenius")

    result = st.session_state.analysis_result
    has_step2_data = bool(st.session_state.open_meteo_data or st.session_state.nasa_data)

    if not result:
        if not has_step2_data and not st.session_state.offline_mode:
            st.warning(
                "Data **Step 2 (Dataset Spasial)** belum diambil. Anda dapat kembali ke Step 2 untuk menarik "
                "data NASA POWER / Open-Meteo, atau aktifkan **Mode Simulasi Fisis Offline** di sidebar untuk melatih langsung."
            )

        c1, c2 = st.columns(2)
        with c1:
            st.markdown(
                """
                <div class="satria-card">
                    <h4>1. Tahap 1: Multi-Model Stacking & Termofisika</h4>
                    <ul>
                        <li><strong>Faiman &amp; Arrhenius:</strong> Ekstraksi suhu modul Tm dan laju kinetika fototermal k.</li>
                        <li><strong>Sub-Model A (XGBoost):</strong> Pola UV-B, SZA, dan temperatur modul.</li>
                        <li><strong>Sub-Model B (LightGBM):</strong> Dinamika kelembapan relatif dan kecepatan angin.</li>
                    </ul>
                </div>
                """,
                unsafe_allow_html=True,
            )
        with c2:
            st.markdown(
                """
                <div class="satria-card">
                    <h4>2. Tahap 2: Site-Adaptation & Kalibrasi BMKG</h4>
                    <p>Prediksi ensemble dikalibrasi terhadap bias lokal atmosfer tropis (Narvaez et al., 2021) dan dioptimasi via Optuna TPE.</p>
                </div>
                """,
                unsafe_allow_html=True,
            )

        if st.button("▶ Latih Model Ensemble Sekarang", type="primary"):
            run_training_pipeline()
            st.rerun()
        return

    metrics = result.get("training_metrics", {})
    weights = metrics.get("ensemble_weights", {})

    top_col, btn_col = st.columns([4, 1])
    with top_col:
        st.caption(
            f"Arsitektur: **{metrics.get('model_name')}** · Status: **{metrics.get('bmkg_site_adaptation_status', 'Calibrated')}**"
        )
    with btn_col:
        if st.button("🔄 Latih Ulang", use_container_width=True):
            run_training_pipeline()
            st.rerun()

    m1, m2, m3, m4, m5 = st.columns(5)
    r2_val = metrics.get("r2_score")
    m1.metric("R² Score", f"{r2_val:.4f}" if isinstance(r2_val, (int, float)) else "N/A")
    m2.metric("MAE", f"{metrics.get('mae', 0):.5f}")
    m3.metric("RMSE", f"{metrics.get('rmse', 0):.5f}")
    m4.metric("Bobot XGBoost (wA)", f"{weights.get('nasa_submodel_wA', 0):.2f}")
    m5.metric("Bobot LightGBM (wB)", f"{weights.get('openmeteo_submodel_wB', 0):.2f}")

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
                    name="Training RMSE",
                )
            ]
        )
        fig_loss.update_layout(
            title="Kurva Penurunan Loss Function (XGBoost Validation RMSE)",
            xaxis_title="Sampel Iterasi Pelatihan",
            yaxis_title="RMSE",
            height=290,
            template="plotly_dark",
            margin=dict(l=25, r=20, t=45, b=25),
        )
        st.plotly_chart(fig_loss, use_container_width=True)

    _render_faiman_and_arrhenius_section(result)
    _render_diagnostics(result)

    if st.button("Lihat Hasil Preskriptif & 3D SHJ →", type="primary"):
        st.session_state.active_menu = "prescriptive"
        st.rerun()
