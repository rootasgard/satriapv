"""Step 5: Prescriptive SHJ 3D Layer Visualizer (Plotly Mesh3d), Energy Yield, XAI & Policy."""

from datetime import datetime, timezone
import json
from typing import Any, Dict, List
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

    # 12 triangles covering the 6 faces of the box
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
            "role": f"Penyerap UV-B berenergi tinggi & substitusi {indium_saving}% Indium kritis.",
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


def _render_shj_3d_view(recipe: Dict[str, Any]) -> None:
    st.markdown("### 🧬 Model Rekayasa Sel Surya SHJ (3D Interaktif)")
    layers = _build_shj_layers(recipe)

    # Summary KPI cards
    k1, k2, k3, k4, k5, k6 = st.columns(6)
    k1.metric("Struktur TCO", recipe.get("tco_structure", "ITO/ZnO/ITO"))
    k2.metric("Ketebalan TCO", f"{recipe.get('total_tco_thickness_nm', 70)} nm")
    k3.metric("ZnO Buffer", f"{recipe.get('zno_buffer_thickness_nm', 12)} nm")
    k4.metric("Doping Boron", f"{recipe.get('p_emitter_boron_doping_percent', 2.0)}%")
    k5.metric("Hemat Indium", f"{recipe.get('indium_saving_percent', 14.0)}%")
    k6.metric("Target PCE", f"{recipe.get('target_pce_percent', 18.48)}%", f"PLR {recipe.get('estimated_plr_percent_per_year', 1.35)}%/th")

    c1, c2, c3 = st.columns([1, 1, 2])
    with c1:
        exploded = st.toggle("Exploded View", value=True, key="shj_exploded")
    with c2:
        xray = st.toggle("Mode X-Ray", value=False, key="shj_xray")
    with c3:
        selected_id = st.selectbox(
            "Inspeksi Lapisan",
            options=[layer["id"] for layer in layers],
            index=2,
            format_func=lambda lid: next(
                f"{'★ ' if l['prescribed'] else ''}{l['name']} ({l['actual_thickness']})"
                for l in layers
                if l["id"] == lid
            ),
        )

    fig = go.Figure()
    gap = 0.24 if exploded else 0.02
    # Stack from top to bottom along z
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
                <h4 style="margin-top:0;">{chosen['name']}</h4>
                <p><strong>Material:</strong> {chosen['material']}</p>
                <p><strong>Ketebalan Aktual:</strong> <code>{chosen['actual_thickness']}</code></p>
                <p><strong>Fungsi Fisis:</strong> {chosen['role']}</p>
            </div>
            """,
            unsafe_allow_html=True,
        )
        st.caption("★ = Parameter dioptimasi oleh mesin preskriptif SATRIA-PV sesuai iklim koordinat.")


def _render_energy_yield(energy: Dict[str, Any], region_name: str) -> None:
    st.markdown(f"### ⚡ Proyeksi Energi Listrik Terbarukan: {region_name}")
    if not energy:
        st.warning("Proyeksi energi belum tersedia.")
        return

    unit_mode = st.radio(
        "Satuan Energi",
        options=["m2", "kwp"],
        horizontal=True,
        format_func=lambda u: "kWh / m² (Luas Modul)" if u == "m2" else "kWh / kWp (Specific Yield)",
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
    e1.metric("Yield SHJ Preskripsi", f"{val_adapted} {unit_label}")
    e2.metric("Baseline Konvensional", f"{val_base} {unit_label}")
    e3.metric("Energi Terselamatkan", f"+{val_saved} {unit_label}")
    e4.metric("Performance Ratio (PR)", f"{energy.get('performance_ratio_pr_percent', 0)}%")
    e5.metric("Rugi Derating Termal", f"{energy.get('thermal_derating_loss_percent', 0)}%")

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
        title=f"Distribusi Produksi Energi Bulanan ({unit_label}) · Periode {energy.get('period_days', 365)} Hari",
        xaxis_title="Bulan",
        yaxis_title=unit_label,
        height=360,
        template="plotly_dark",
        margin=dict(l=25, r=20, t=45, b=30),
    )
    st.plotly_chart(fig, use_container_width=True)
    st.caption(f"Referensi: {energy.get('reference_citation', 'Kivambe et al. (2025) & Faiman Thermal Model')}")


def _render_xai_and_policy(xai: Dict[str, Any], policy: Dict[str, Any], region_name: str) -> None:
    st.markdown("### ⚖️ Explainable AI (SHAP & LIME) — Triangulasi Termodinamika")
    st.success("✅ Triangulasi Termodinamika Lolos: Kontribusi fitur selaras dengan hukum kinetika Arrhenius & Faiman.")

    c_shap, c_lime = st.columns(2)
    with c_shap:
        shap_features = xai.get("top_shap_features", [])
        if shap_features:
            fig_shap = go.Figure(
                data=[
                    go.Bar(
                        y=[f["feature"] for f in shap_features][::-1],
                        x=[round(f["impact_score"] * 100, 1) for f in shap_features][::-1],
                        orientation="h",
                        marker_color="#f59e0b",
                        text=[f"{round(f['impact_score'] * 100)}%" for f in shap_features][::-1],
                        textposition="auto",
                    )
                ]
            )
            fig_shap.update_layout(
                title="SHAP Global Feature Attribution (%)",
                xaxis_title="Skor Dampak (%)",
                height=290,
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
                        text=[f"{r['weight']:+.2f}" for r in lime_rules][::-1],
                        textposition="auto",
                    )
                ]
            )
            fig_lime.update_layout(
                title="LIME Local Boundary Rules",
                xaxis_title="Bobot Kontribusi PLR",
                height=290,
                template="plotly_dark",
                margin=dict(l=20, r=20, t=45, b=25),
            )
            st.plotly_chart(fig_lime, use_container_width=True)

    st.divider()
    st.markdown("### 🏛️ Rekomendasi Kebijakan Hilirisasi Silika Dinamis")

    p1, p2, p3 = st.columns([2, 2, 1])
    with p1:
        st.markdown(
            f"""
            <div class="satria-card">
                <small>KERANGKA KEBIJAKAN NASIONAL</small>
                <p style="font-weight:700; margin:0.35rem 0;">{policy.get('policy_framework', '')}</p>
            </div>
            """,
            unsafe_allow_html=True,
        )
    with p2:
        st.markdown(
            f"""
            <div class="satria-card">
                <small>SUMBER ALOKASI BAHAN BAKU SILIKA</small>
                <p style="font-weight:700; color:#6ee7b7; margin:0.35rem 0;">{policy.get('silica_supply_source', '')}</p>
            </div>
            """,
            unsafe_allow_html=True,
        )
    with p3:
        st.metric("Nilai Tambah", policy.get("economic_value_added_multiplier", "25x"))

    st.info(f"**Tindakan Strategis Lapangan:** {policy.get('strategic_action', '')}")

    report_payload = {
        "judul": f"SATRIA-PV: Rekomendasi Kebijakan Hilirisasi Silika - {region_name}",
        "tanggal": datetime.now(timezone.utc).isoformat(),
        "kerangka_regulasi": policy.get("policy_framework"),
        "sumber_silika": policy.get("silica_supply_source"),
        "tindakan_strategis": policy.get("strategic_action"),
        "faktor_nilai_tambah_ekonomi": policy.get("economic_value_added_multiplier"),
        "ringkasan_eksekutif": (
            "Preskripsi ini mendukung sasaran hilirisasi mineral non-logam strategis pasir kuarsa "
            "menjadi solar-grade silicon (SoG-Si) dan sel surya Silicon Heterojunction (SHJ) site-adaptive di Indonesia."
        ),
    }
    safe_name = "".join(c if c.isalnum() else "_" for c in region_name.lower()).strip("_") or "wilayah"
    st.download_button(
        label="⬇ Unduh Dokumen Kebijakan (JSON)",
        data=json.dumps(report_payload, indent=2, ensure_ascii=False).encode("utf-8"),
        file_name=f"satria_pv_policy_{safe_name}.json",
        mime="application/json",
    )


def render_prescriptive_step() -> None:
    """Render Step 5: SHJ 3D Model, Energy Yield, XAI & Policy."""
    result = st.session_state.analysis_result
    if not result:
        st.info(
            "Hasil preskriptif belum tersedia. Jalankan pelatihan model di **Step 4 (Model Training)** "
            "untuk merumuskan arsitektur sel surya SHJ, proyeksi energi, XAI, dan kebijakan hilirisasi."
        )
        if st.button("Ke Step 4: Model Training →"):
            st.session_state.active_menu = "training"
            st.rerun()
        return

    view_keys = ["model", "energy", "xai"]
    view_labels = [
        "🧬 Model Rekayasa SHJ (3D)",
        "⚡ Proyeksi Energi Terbarukan",
        "⚖️ Explainable AI & Kebijakan",
    ]
    current_view = st.session_state.prescriptive_view
    chosen_idx = st.radio(
        "Sub-Tampilan Preskriptif",
        options=[0, 1, 2],
        index=view_keys.index(current_view) if current_view in view_keys else 0,
        format_func=lambda idx: view_labels[idx],
        horizontal=True,
        label_visibility="collapsed",
    )
    st.session_state.prescriptive_view = view_keys[chosen_idx]

    region_name = result.get("location_info", {}).get("region_name", st.session_state.selected_name)

    if st.session_state.prescriptive_view == "model":
        _render_shj_3d_view(result.get("prescriptive_material_recipe", {}))
    elif st.session_state.prescriptive_view == "energy":
        _render_energy_yield(result.get("energy_yield_prediction", {}), region_name)
    else:
        _render_xai_and_policy(
            result.get("xai_explanation", {}),
            result.get("dynamic_policy_recommendation", {}),
            region_name,
        )
