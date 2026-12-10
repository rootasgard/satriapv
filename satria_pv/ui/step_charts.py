"""Step 3: Recommended data-type-specific Plotly telemetry visualizations."""

from typing import Dict, List, Optional
import pandas as pd
import plotly.graph_objects as go
from plotly.subplots import make_subplots
import streamlit as st

from satria_pv.ui.styles import PARAM_CONFIGS


def _render_single_source_chart(
    title: str,
    badge: str,
    data: Optional[dict],
    active_params: List[str],
    is_discrete_forecast: bool = False,
) -> None:
    if not data or not data.get("rows"):
        return

    df = pd.DataFrame(data["rows"])
    available = [p for p in active_params if p in df.columns]
    if not available:
        st.info(f"{title}: tidak ada parameter aktif yang tersedia dalam dataset ini.")
        return

    st.markdown(f"#### {title}")
    st.caption(
        f"{badge} · Total {len(df)} titik observasi ({data.get('temporal_resolution')}) · "
        "Visualisasi otomatis: Area untuk fluks radiasi GHI, Line untuk variabel atmosfer kontinu."
    )

    stat_cols = st.columns(min(4, len(available)))
    for col, param in zip(stat_cols, available[:4]):
        series = pd.to_numeric(df[param], errors="coerce").dropna()
        if not series.empty:
            cfg = PARAM_CONFIGS.get(param, {"short_label": param, "unit": ""})
            col.metric(
                f"Rata-rata {cfg['short_label']}",
                f"{series.mean():.2f} {cfg['unit']}",
                f"Maks {series.max():.1f}",
            )

    has_ghi = "GHI" in available
    has_others = any(p != "GHI" for p in available)
    use_dual = has_ghi and has_others

    fig = make_subplots(specs=[[{"secondary_y": use_dual}]])
    for param in available:
        cfg = PARAM_CONFIGS.get(param, {"short_label": param, "unit": "", "color": "#FFD43B"})
        secondary = use_dual and param == "GHI"
        y_vals = pd.to_numeric(df[param], errors="coerce")

        # Recommended chart type per physical quantity:
        # - GHI (irradiance flux): Area chart to reflect radiant energy density over time
        # - Atmospheric telemetry (Ta, RH, UV-B, wind): Line chart (with markers for 3-hourly BMKG)
        if param == "GHI":
            trace = go.Scatter(
                x=df["timestamp"],
                y=y_vals,
                mode="lines",
                name=f"{cfg['short_label']} ({cfg['unit']})",
                line=dict(color=cfg["color"], width=2),
                fill="tozeroy",
                fillcolor="rgba(255, 212, 59, 0.18)",
            )
        else:
            trace = go.Scatter(
                x=df["timestamp"],
                y=y_vals,
                mode="lines+markers" if is_discrete_forecast else "lines",
                name=f"{cfg['short_label']} ({cfg['unit']})",
                line=dict(color=cfg["color"], width=2),
                marker=dict(size=5) if is_discrete_forecast else None,
            )
        fig.add_trace(trace, secondary_y=secondary)

    fig.update_layout(
        height=390,
        hovermode="x unified",
        template="plotly_dark",
        margin=dict(l=20, r=20, t=30, b=30),
        legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="right", x=1),
    )
    if use_dual:
        fig.update_yaxes(title_text="Variabel Atmosfer (Ta / RH / UV-B / Angin)", secondary_y=False)
        fig.update_yaxes(title_text="Iradiansi Surya GHI (W/m²)", secondary_y=True)

    st.plotly_chart(fig, use_container_width=True)


def render_charts_step() -> None:
    """Render Step 3: Recommended data-type-driven telemetry time-series dashboard."""
    st.subheader(f"📊 Visualisasi Grafik Telemetri: {st.session_state.selected_name}")

    nasa_data = st.session_state.nasa_data
    om_data = st.session_state.open_meteo_data
    bmkg_data = st.session_state.bmkg_data
    result = st.session_state.analysis_result

    training_data = None
    if result and result.get("chart_data"):
        training_data = {
            "source": "Data Training Rekayasa Fitur",
            "temporal_resolution": "sesuai periode training",
            "rows": result["chart_data"],
        }

    if not any([nasa_data, om_data, bmkg_data, training_data]):
        st.info(
            "Belum ada dataset yang diambil. Silakan ambil data dari Open-Meteo, NASA POWER, "
            "atau BMKG di **Step 2 (Dataset Spasial)** terlebih dahulu."
        )
        if st.button("Ke Step 2: Dataset Spasial →"):
            st.session_state.active_menu = "data"
            st.rerun()
        return

    active_params = st.multiselect(
        "Parameter Telemetri yang Ditampilkan",
        options=list(PARAM_CONFIGS.keys()),
        default=st.session_state.selected_params,
        format_func=lambda k: f"{PARAM_CONFIGS[k]['short_label']} ({PARAM_CONFIGS[k]['unit']})",
    )

    if not active_params:
        st.warning("Pilih setidaknya satu parameter untuk diplot.")
        return

    tab = st.session_state.chart_source_tab
    sources_to_show: Dict[str, tuple[str, str, Optional[dict], bool]] = {
        "open-meteo": ("☁️ Open-Meteo Reanalysis ERA5", "Resolusi ~0.1° (9 km) · Presisi Tinggi", om_data, False),
        "nasa-power": ("🌍 NASA POWER (Langley Research Center)", "Resolusi ~0.5° (50 km) · Satelit", nasa_data, False),
        "bmkg": ("📡 BMKG Data Terbuka Indonesia", "Resolusi ADM4 · Prakiraan 3-Jam", bmkg_data, True),
        "training": ("⚙️ Data Runtun Waktu Pelatihan Model", "Fitur Faiman & Arrhenius Terrekayasa", training_data, False),
    }

    if tab == "all":
        shown = 0
        for title, badge, payload, is_discrete in sources_to_show.values():
            if payload and payload.get("rows"):
                _render_single_source_chart(title, badge, payload, active_params, is_discrete)
                shown += 1
        if shown == 0:
            st.warning("Tidak ada sumber data dengan baris valid.")
    else:
        title, badge, payload, is_discrete = sources_to_show[tab]
        if payload and payload.get("rows"):
            _render_single_source_chart(title, badge, payload, active_params, is_discrete)
        else:
            st.warning(f"Dataset untuk **{title}** belum tersedia. Ambil data pada Step 2 atau latih model pada Step 4.")
