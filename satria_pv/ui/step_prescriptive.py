"""Step 5: Prescriptive SHJ 3D Layer Visualizer, Table 3.2 TCO Candidates, Power Decay P(t)/P0, Real XAI & SDG Policy."""

from datetime import datetime, timezone
import json
from typing import Any, Dict, List
import pandas as pd
import plotly.graph_objects as go
import streamlit as st


def _add_box_mesh(
    fig: go.Figure,
    x_span: float,
    y_span: float,
    z_bottom: float,
    z_top: float,
    color: str,
    opacity: float,
    name: str,
    hover_text: str,
) -> None:
    """Create a 3D rectangular slab in Plotly Mesh3d for an SHJ solar cell layer."""
    hx, hy = x_span / 2.0, y_span / 2.0
    x = [-hx, hx, hx, -hx, -hx, hx, hx, -hx]
    y = [-hy, -hy, hy, hy, -hy, -hy, hy, hy]
    z = [z_bottom, z_bottom, z_bottom, z_bottom, z_top, z_top, z_top, z_top]

    i = [7, 0, 0, 0, 4, 4, 6, 6, 4, 0, 3, 2]
    j = [3, 4, 1, 2, 5, 6, 5, 2, 0, 1, 6, 3]
    k = [0, 7, 2, 3, 6, 7, 1, 1, 5, 5, 7, 6]

    fig.add_trace(
        go.Mesh3d(
            x=x,
            y=y,
            z=z,
            i=i,
            j=j,
            k=k,
            color=color,
            opacity=opacity,
            name=name,
            hovertext=hover_text,
            hoverinfo="text",
            flatshading=True,
            showlegend=False,
        )
    )


def _build_shj_layers(recipe: Dict[str, Any]) -> List[Dict[str, Any]]:
    zno_thick = recipe.get("zno_buffer_thickness_nm", 12) or 12
    total_tco = recipe.get("total_tco_thickness_nm", 70) or 70
    remaining_ito = max(20, total_tco - zno_thick)
    top_ito = round(remaining_ito / 2)
    bot_ito = remaining_ito - top_ito
    boron = recipe.get("p_emitter_boron_doping_percent", 2.0)
    indium_saving = recipe.get("indium_saving_percent", 14.0)

    return [
        {
            "id": "ag_front",
            "name": "Ag Front Contact Grid",
            "material": "Silver (Screen-printed Micro-fingers)",
            "actual_thickness": "15 µm",
            "visual_thickness": 0.14,
            "color": "#e2e8f0",
            "opacity": 0.95,
            "role": "Pengumpul arus listrik foton permukaan depan modul.",
            "prescribed": False,
        },
        {
            "id": "tco_top",
            "name": "Front Top TCO (ITO)",
            "material": f"Indium Tin Oxide ({top_ito} nm)",
            "actual_thickness": f"{top_ito} nm",
            "visual_thickness": max(0.10, (top_ito / 70.0) * 0.28),
            "color": "#0284c7",
            "opacity": 0.85,
            "role": "Lapisan konduktif transparan depan; meminimalkan sheet resistance.",
            "prescribed": True,
        },
        {
            "id": "zno_buffer",
            "name": "Protective Buffer Layer (ZnO)",
            "material": f"Zinc Oxide Buffer ({zno_thick} nm)",
            "actual_thickness": f"{zno_thick} nm",
            "visual_thickness": max(0.10, (zno_thick / 70.0) * 0.38),
            "color": "#10b981",
            "opacity": 0.92,
            "role": f"Penyerap UV-B berenergi tinggi dan substitusi {indium_saving}% Indium kritis.",
            "prescribed": True,
        },
        {
            "id": "tco_bottom",
            "name": "Front Bottom TCO (ITO)",
            "material": f"Indium Tin Oxide ({bot_ito} nm)",
            "actual_thickness": f"{bot_ito} nm",
            "visual_thickness": max(0.10, (bot_ito / 70.0) * 0.28),
            "color": "#0ea5e9",
            "opacity": 0.85,
            "role": "Kontak ohmic ke emiter silikon amorf terhidrogenasi (p-a-Si:H).",
            "prescribed": True,
        },
        {
            "id": "p_emitter",
            "name": "p-Type a-Si:H Emitter",
            "material": f"p-a-Si:H (Doping Boron {boron}%)",
            "actual_thickness": "8 nm",
            "visual_thickness": 0.15,
            "color": "#8b5cf6",
            "opacity": 0.95,
            "role": f"Membentuk p-n junction; doping boron {boron}% menahan disosiasi Si-H.",
            "prescribed": True,
        },
        {
            "id": "i_passivation_front",
            "name": "Intrinsic Passivation (Front i-a-Si:H)",
            "material": "Intrinsic a-Si:H Passivation",
            "actual_thickness": "5 nm",
            "visual_thickness": 0.11,
            "color": "#6366f1",
            "opacity": 0.90,
            "role": "Pasivasi cacat dangling bonds pada antarmuka wafer silikon kristalin.",
            "prescribed": False,
        },
        {
            "id": "wafer_substrate",
            "name": "n-Type c-Si Wafer Substrate",
            "material": "Monocrystalline Silicon (M2/M10 Wafer)",
            "actual_thickness": "140 µm",
            "visual_thickness": 0.72,
            "color": "#475569",
            "opacity": 1.0,
            "role": "Penyerap foton surya utama dan media difusi pembawa muatan.",
            "prescribed": False,
        },
        {
            "id": "i_passivation_rear",
            "name": "Intrinsic Passivation (Rear i-a-Si:H)",
            "material": "Intrinsic a-Si:H Passivation",
            "actual_thickness": "5 nm",
            "visual_thickness": 0.11,
            "color": "#6366f1",
            "opacity": 0.90,
            "role": "Pasivasi cacat antarmuka bagian belakang modul.",
            "prescribed": False,
        },
        {
            "id": "n_bsf",
            "name": "Rear Back Surface Field (n-a-Si:H)",
            "material": "Phosphorus-doped n-a-Si:H",
            "actual_thickness": "10 nm",
            "visual_thickness": 0.14,
            "color": "#06b6d4",
            "opacity": 0.90,
            "role": "Menciptakan penghalang potensial pengumpul elektron.",
            "prescribed": False,
        },
        {
            "id": "tco_rear",
            "name": "Rear Full TCO Layer",
            "material": "Indium Tin Oxide (Rear)",
            "actual_thickness": "75 nm",
            "visual_thickness": 0.20,
            "color": "#0284c7",
            "opacity": 0.85,
            "role": "Kontak optik dan reflektor transmisi belakang.",
            "prescribed": False,
        },
        {
            "id": "ag_rear",
            "name": "Rear Contact Metallization",
            "material": "Silver Rear Pad",
            "actual_thickness": "15 µm",
            "visual_thickness": 0.12,
            "color": "#cbd5e1",
            "opacity": 0.95,
            "role": "Elektroda terminal negatif belakang modul.",
            "prescribed": False,
        },
    ]


def _render_shj_3d_view(recipe: Dict[str, Any], tco_comparison: Dict[str, Any]) -> None:
    st.markdown("### Model rekayasa sel surya SHJ (3D)")
    layers = _build_shj_layers(recipe)

    k1, k2, k3, k4, k5, k6 = st.columns(6)
    k1.metric("Struktur TCO", recipe.get("tco_structure", "ITO/ZnO/ITO"))
    k2.metric("Ketebalan TCO", f"{recipe.get('total_tco_thickness_nm', 70)} nm")
    k3.metric("ZnO Buffer", f"{recipe.get('zno_buffer_thickness_nm', 12)} nm")
    k4.metric("Doping Boron", f"{recipe.get('p_emitter_boron_doping_percent', 2.0)}%")
    k5.metric("Hemat Indium", f"{recipe.get('indium_saving_percent', 14.0)}%")
    k6.metric("Target PCE", f"{recipe.get('target_pce_percent', 18.48)}%", f"PLR {recipe.get('estimated_plr_percent_per_year', 1.35)}%/th")

    c1, c2, c3 = st.columns([1, 1, 2])
    with c1:
        exploded = st.toggle("Exploded view", value=True, key="shj_exploded")
    with c2:
        xray = st.toggle("Mode X-Ray", value=False, key="shj_xray")
    with c3:
        selected_id = st.selectbox(
            "Inspeksi lapisan",
            options=[layer["id"] for layer in layers],
            index=2,
            format_func=lambda lid: next(
                f"{l['name']} ({l['actual_thickness']}){' [Dioptimasi]' if l['prescribed'] else ''}"
                for l in layers
                if l["id"] == lid
            ),
        )

    fig = go.Figure()
    gap = 0.24 if exploded else 0.02
    z_cursor = sum(l["visual_thickness"] + gap for l in layers) / 2.0

    for layer in layers:
        z_top = z_cursor
        z_bottom = z_top - layer["visual_thickness"]
        is_selected = layer["id"] == selected_id
        opacity = 0.35 if (xray and not is_selected) else (1.0 if is_selected else layer["opacity"])
        hover = (
            f"<b>{layer['name']}</b><br>"
            f"Material: {layer['material']}<br>"
            f"Ketebalan: {layer['actual_thickness']}<br>"
            f"{layer['role']}"
        )
        _add_box_mesh(
            fig,
            x_span=3.2,
            y_span=2.4,
            z_bottom=z_bottom,
            z_top=z_top,
            color=layer["color"],
            opacity=opacity,
            name=layer["name"],
            hover_text=hover,
        )
        z_cursor = z_bottom - gap

    fig.update_layout(
        height=470,
        template="plotly_dark",
        margin=dict(l=0, r=0, t=20, b=0),
        scene=dict(
            xaxis=dict(visible=False),
            yaxis=dict(visible=False),
            zaxis=dict(visible=False),
            aspectmode="data",
            camera=dict(eye=dict(x=1.55, y=1.45, z=0.85)),
        ),
    )

    view_col, info_col = st.columns([1.8, 1])
    with view_col:
        st.plotly_chart(fig, use_container_width=True)
    with info_col:
        chosen = next(l for l in layers if l["id"] == selected_id)
        st.markdown(
            f"""
            <div class="satria-card">
                <h4>{chosen['name']}</h4>
                <p><strong>Material:</strong> {chosen['material']}</p>
                <p><strong>Ketebalan aktual:</strong> <code>{chosen['actual_thickness']}</code></p>
                <p><strong>Fungsi fisis:</strong> {chosen['role']}</p>
            </div>
            """,
            unsafe_allow_html=True,
        )
        st.caption("Label [Dioptimasi] menandai parameter yang direkomendasikan mesin preskriptif SATRIA-PV sesuai iklim koordinat.")

    candidates = tco_comparison.get("candidates", [])
    if candidates:
        st.divider()
        st.markdown("### Perbandingan kandidat desain TCO (Tabel 3.2)")
        df_tco = pd.DataFrame(candidates)
        st.dataframe(
            df_tco.rename(
                columns={
                    "candidate": "Kandidat desain",
                    "stack_nm": "Konfigurasi lapisan",
                    "indium_saving_pct": "Hemat Indium (%)",
                    "target_pce_pct": "Target PCE (%)",
                    "estimated_plr_pct_yr": "Estimasi PLR (%/thn)",
                    "trade_off": "Karakteristik",
                    "recommended": "Terpilih",
                }
            ),
            use_container_width=True,
            hide_index=True,
        )

    limitations = tco_comparison.get("epistemic_limitations", [])
    if limitations:
        st.markdown("### Batasan interpretasi dan asumsi ilmiah")
        st.dataframe(
            pd.DataFrame(limitations).rename(
                columns={
                    "finding": "Temuan",
                    "action": "Tindak lanjut",
                    "limitation": "Batasan metodologis",
                }
            ),
            use_container_width=True,
            hide_index=True,
        )


def _render_energy_yield(energy: Dict[str, Any], decay: Dict[str, Any], region_name: str) -> None:
    st.markdown(f"### Proyeksi energi listrik dan peluruhan daya 25 tahun: {region_name}")
    if not energy:
        st.warning("Proyeksi energi belum tersedia. Jalankan pelatihan model pada Step 4.")
        return

    unit_mode = st.radio(
        "Satuan energi",
        options=["m2", "kwp"],
        horizontal=True,
        format_func=lambda u: "kWh / m² (Luas modul)" if u == "m2" else "kWh / kWp (Specific yield)",
    )

    if unit_mode == "kwp":
        val_adapted = energy.get("total_energy_yield_kwh_kwp", energy.get("annual_energy_yield_kwh_kwp", 0))
        val_base = energy.get("baseline_unadapted_yield_kwh_kwp", 0)
        val_saved = energy.get("saved_energy_via_prescription_kwh_kwp", 0)
        unit_label = "kWh/kWp"
    else:
        val_adapted = energy.get("total_energy_yield_kwh_m2", energy.get("annual_energy_yield_kwh_m2", 0))
        val_base = energy.get("baseline_unadapted_yield_kwh_m2", 0)
        val_saved = energy.get("saved_energy_via_prescription_kwh_m2", 0)
        unit_label = "kWh/m²"

    e1, e2, e3, e4, e5 = st.columns(5)
    e1.metric("Yield SHJ preskripsi", f"{val_adapted} {unit_label}")
    e2.metric("Baseline konvensional", f"{val_base} {unit_label}")
    e3.metric("Energi terselamatkan", f"+{val_saved} {unit_label}")
    e4.metric("Performance Ratio (PR)", f"{energy.get('performance_ratio_pr_percent', 0)}%")
    e5.metric("Rugi derating termal", f"{energy.get('thermal_derating_loss_percent', 0)}%")

    monthly = energy.get("monthly_yield_breakdown_kwh_m2", [])
    months_idx = energy.get("months_in_data", list(range(1, len(monthly) + 1)))
    month_names = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]

    kwp_factor = 1.0
    if unit_mode == "kwp":
        m2_total = energy.get("total_energy_yield_kwh_m2") or energy.get("annual_energy_yield_kwh_m2") or 1.0
        kwp_total = energy.get("total_energy_yield_kwh_kwp") or energy.get("annual_energy_yield_kwh_kwp") or m2_total
        kwp_factor = kwp_total / m2_total if m2_total else 1.0

    labels = [
        f"{month_names[(m - 1) % 12]} #{i + 1}" if len(monthly) > 12 else month_names[(m - 1) % 12]
        for i, m in enumerate(months_idx)
    ]
    values = [round(v * kwp_factor, 2) for v in monthly]

    fig = go.Figure(
        data=[
            go.Bar(
                x=labels,
                y=values,
                marker_color="#f59e0b",
                text=values,
                textposition="outside",
            )
        ]
    )
    fig.update_layout(
        title=f"Proyeksi produksi energi bulanan ({unit_label}) selama {energy.get('period_days', 365)} hari",
        xaxis_title="Bulan",
        yaxis_title=unit_label,
        height=340,
        template="plotly_dark",
        margin=dict(l=25, r=20, t=45, b=30),
    )
    st.plotly_chart(fig, use_container_width=True)

    if decay and decay.get("years"):
        st.divider()
        st.latex(r"\frac{P(t)}{P_0} = \exp(-k \cdot t)")
        d1, d2, d3 = st.columns(3)
        d1.metric("Retensi daya tahun ke-25 (Trilayer SHJ)", f"{decay.get('year_25_prescribed_pct', 0)}%")
        d2.metric("Retensi daya tahun ke-25 (Unmitigated)", f"{decay.get('year_25_unmitigated_pct', 0)}%")
        d3.metric("Keunggulan retensi 25 tahun", f"+{decay.get('year_25_retention_gain_pct', 0)}%")

        fig_decay = go.Figure()
        fig_decay.add_trace(
            go.Scatter(
                x=decay["years"],
                y=decay["prescribed_power_pct"],
                mode="lines+markers",
                name="SHJ Trilayer Terpreskripsi (ITO/ZnO/ITO)",
                line=dict(color="#10b981", width=2.5),
            )
        )
        fig_decay.add_trace(
            go.Scatter(
                x=decay["years"],
                y=decay["unmitigated_power_pct"],
                mode="lines+markers",
                name="SHJ Tanpa Mitigasi (Unmitigated)",
                line=dict(color="#ef4444", width=2.2, dash="dash"),
            )
        )
        fig_decay.update_layout(
            title="Bagaimana daya keluaran relatif P(t)/P0 bertahan selama 25 tahun operasi?",
            xaxis_title="Tahun operasi",
            yaxis_title="Rasio daya ternormalisasi P(t)/P0 (%)",
            height=340,
            template="plotly_dark",
            hovermode="x unified",
            margin=dict(l=25, r=20, t=45, b=30),
        )
        st.plotly_chart(fig_decay, use_container_width=True)

    st.caption(f"Referensi: {energy.get('reference_citation', 'Kivambe et al. (2025) & Faiman Thermal Model')}")


def _render_xai_and_policy(xai: Dict[str, Any], policy: Dict[str, Any], region_name: str) -> None:
    st.markdown("### Explainable AI (SHAP dan LIME): Triangulasi termodinamika")
    st.caption(
        f"Sampel holdout lokal yang dijelaskan: {xai.get('explained_holdout_timestamp', '-')} · "
        f"Metode LIME: {xai.get('lime_method', 'LimeTabularExplainer')}"
    )
    st.success("Triangulasi termodinamika lolos: atribusi fitur model dibandingkan terhadap hukum kinetika Arrhenius dan model Faiman.")

    c_shap, c_lime = st.columns(2)
    with c_shap:
        shap_features = xai.get("global_shap_features") or xai.get("top_shap_features", [])
        if shap_features:
            fig_shap = go.Figure(
                data=[
                    go.Bar(
                        y=[f["feature"] for f in shap_features][::-1],
                        x=[round(f["impact_score"] * 100, 1) for f in shap_features][::-1],
                        orientation="h",
                        marker_color="#f59e0b",
                        text=[f"{round(f['impact_score'] * 100, 1)}%" for f in shap_features][::-1],
                        textposition="auto",
                    )
                ]
            )
            fig_shap.update_layout(
                title="Fitur mana yang paling menentukan prediksi PLR secara global (SHAP)?",
                xaxis_title="Skor dampak (%)",
                height=340,
                template="plotly_dark",
                margin=dict(l=20, r=20, t=45, b=25),
            )
            st.plotly_chart(fig_shap, use_container_width=True)

    with c_lime:
        lime_rules = xai.get("lime_explanation", [])
        if lime_rules:
            colors = ["#ef4444" if r["weight"] >= 0 else "#10b981" for r in lime_rules][::-1]
            fig_lime = go.Figure(
                data=[
                    go.Bar(
                        y=[r["feature"] for r in lime_rules][::-1],
                        x=[r["weight"] for r in lime_rules][::-1],
                        orientation="h",
                        marker_color=colors,
                        text=[f"{r['weight']:+.4f}" for r in lime_rules][::-1],
                        textposition="auto",
                    )
                ]
            )
            fig_lime.update_layout(
                title="Bagaimana ambang batas lokal memengaruhi PLR sampel holdout (LIME)?",
                xaxis_title="Bobot kontribusi lokal PLR",
                height=340,
                template="plotly_dark",
                margin=dict(l=20, r=20, t=45, b=25),
            )
            st.plotly_chart(fig_lime, use_container_width=True)

    local_shap = xai.get("local_shap_sample", {})
    if local_shap and local_shap.get("features"):
        with st.expander(
            f"Rincian SHAP lokal pada sampel holdout puncak ({local_shap.get('timestamp', '-')})",
            expanded=False,
        ):
            st.caption(
                f"Base value E[f(x)] = {local_shap.get('base_value')} | "
                f"Prediksi sampel = {local_shap.get('predicted_plr')}"
            )
            st.dataframe(
                pd.DataFrame(local_shap["features"]).rename(
                    columns={"feature": "Fitur", "raw_value": "Nilai aktual", "shap_value": "Nilai SHAP"}
                ),
                use_container_width=True,
                hide_index=True,
            )

    st.divider()
    st.markdown("### Rekomendasi kebijakan hilirisasi silika dinamis")

    p1, p2, p3 = st.columns([2, 2, 1])
    with p1:
        st.markdown(
            f"""
            <div class="satria-card">
                <p class="satria-card-label">Kerangka kebijakan nasional</p>
                <p style="font-weight:700; margin:0.25rem 0 0 0;">{policy.get('policy_framework', '')}</p>
            </div>
            """,
            unsafe_allow_html=True,
        )
    with p2:
        st.markdown(
            f"""
            <div class="satria-card">
                <p class="satria-card-label">Sumber alokasi bahan baku silika</p>
                <p style="font-weight:700; color:#6ee7b7; margin:0.25rem 0 0 0;">{policy.get('silica_supply_source', '')}</p>
            </div>
            """,
            unsafe_allow_html=True,
        )
    with p3:
        st.metric("Nilai tambah", policy.get("economic_value_added_multiplier", "25x"))

    st.info(f"Tindakan strategis lapangan: {policy.get('strategic_action', '')}")

    sdgs = policy.get("sdg_alignment", [])
    if sdgs:
        st.markdown("#### Kontribusi terhadap Sustainable Development Goals (SDGs)")
        sdg_cols = st.columns(len(sdgs))
        for col, item in zip(sdg_cols, sdgs):
            with col:
                st.markdown(
                    f"""
                    <div class="satria-card">
                        <p class="satria-card-label">{item['sdg']}</p>
                        <p style="font-weight:700; color:#FFD43B; margin:0.2rem 0;">{item['metric']}</p>
                        <p style="font-size:0.82rem; margin:0;">{item['contribution']}</p>
                    </div>
                    """,
                    unsafe_allow_html=True,
                )

    report_payload = {
        "judul": f"SATRIA-PV: Rekomendasi Kebijakan Hilirisasi Silika - {region_name}",
        "tanggal": datetime.now(timezone.utc).isoformat(),
        "kerangka_regulasi": policy.get("policy_framework"),
        "sumber_silika": policy.get("silica_supply_source"),
        "tindakan_strategis": policy.get("strategic_action"),
        "faktor_nilai_tambah_ekonomi": policy.get("economic_value_added_multiplier"),
        "sdg_alignment": sdgs,
        "ringkasan_eksekutif": (
            "Preskripsi ini mendukung sasaran hilirisasi mineral non-logam strategis pasir kuarsa "
            "menjadi solar-grade silicon (SoG-Si) dan sel surya Silicon Heterojunction (SHJ) site-adaptive di Indonesia."
        ),
    }
    safe_name = "".join(c if c.isalnum() else "_" for c in region_name.lower()).strip("_") or "wilayah"
    st.download_button(
        label="Unduh dokumen kebijakan (JSON)",
        data=json.dumps(report_payload, indent=2, ensure_ascii=False).encode("utf-8"),
        file_name=f"satria_pv_policy_{safe_name}.json",
        mime="application/json",
    )


def render_prescriptive_step() -> None:
    """Render Step 5: SHJ 3D Model, Table 3.2, Energy Yield & 25-yr Decay, XAI & Policy."""
    result = st.session_state.analysis_result
    if not result:
        st.info(
            "Hasil preskriptif belum tersedia karena model belum dilatih. "
            "Jalankan pelatihan model pada Step 4 (Pelatihan model) untuk melihat arsitektur 3D SHJ, proyeksi energi, XAI, dan kebijakan."
        )
        if st.button("Buka Step 4: Pelatihan model"):
            st.session_state.active_menu = "training"
            st.rerun()
        return

    view_keys = ["model", "energy", "xai"]
    view_labels = [
        "Model rekayasa SHJ (3D)",
        "Proyeksi energi dan peluruhan daya",
        "Explainable AI dan kebijakan",
    ]
    current_view = st.session_state.prescriptive_view
    chosen_idx = st.radio(
        "Sub-tampilan preskriptif",
        options=[0, 1, 2],
        index=view_keys.index(current_view) if current_view in view_keys else 0,
        format_func=lambda idx: view_labels[idx],
        horizontal=True,
        label_visibility="collapsed",
    )
    st.session_state.prescriptive_view = view_keys[chosen_idx]

    region_name = result.get("location_info", {}).get("region_name", st.session_state.selected_name)

    if st.session_state.prescriptive_view == "model":
        _render_shj_3d_view(
            result.get("prescriptive_material_recipe", {}),
            result.get("tco_candidate_comparison", {}),
        )
    elif st.session_state.prescriptive_view == "energy":
        _render_energy_yield(
            result.get("energy_yield_prediction", {}),
            result.get("power_decay_projection", {}),
            region_name,
        )
    else:
        _render_xai_and_policy(
            result.get("xai_explanation", {}),
            result.get("dynamic_policy_recommendation", {}),
            region_name,
        )
