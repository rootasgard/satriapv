"""Shared UI constants, Pythonic styling, and header/footer components for SATRIA-PV."""

import base64
from pathlib import Path
import sys
from typing import Dict
import plotly.graph_objects as go
import streamlit as st

ASSETS_DIR = Path(__file__).resolve().parents[2] / "assets"
LOGO_PATH = ASSETS_DIR / "logo.png"
FAVICON_PATH = ASSETS_DIR / "favicon.ico"

PARAM_CONFIGS: Dict[str, Dict[str, str]] = {
    "GHI": {
        "id": "GHI",
        "label": "Radiasi global (GHI)",
        "short_label": "GHI",
        "unit": "W/m²",
        "color": "#FFD43B",
    },
    "Ta": {
        "id": "Ta",
        "label": "Suhu udara ambien (Ta)",
        "short_label": "Suhu (Ta)",
        "unit": "°C",
        "color": "#ef4444",
    },
    "RH": {
        "id": "RH",
        "label": "Kelembapan relatif (RH)",
        "short_label": "Kelembapan",
        "unit": "%",
        "color": "#38bdf8",
    },
    "UV_B": {
        "id": "UV_B",
        "label": "Indeks UV-B",
        "short_label": "UV-B",
        "unit": "Index",
        "color": "#a855f7",
    },
    "wind_speed": {
        "id": "wind_speed",
        "label": "Kecepatan angin",
        "short_label": "Angin",
        "unit": "m/s",
        "color": "#10b981",
    },
}

WORKFLOW_STEPS = [
    {
        "id": "location",
        "label": "1. Pilih lokasi",
        "desc": "Titik geospasial dan sentra silika",
    },
    {
        "id": "data",
        "label": "2. Dataset spasial",
        "desc": "NASA POWER, Open-Meteo, dan BMKG",
    },
    {
        "id": "visualize",
        "label": "3. Visualisasi grafik",
        "desc": "Deret waktu telemetri multi-sumber",
    },
    {
        "id": "training",
        "label": "4. Pelatihan model",
        "desc": "Faiman, Arrhenius, dan ensemble ML",
    },
    {
        "id": "prescriptive",
        "label": "5. Hasil preskriptif",
        "desc": "SHJ 3D, produksi energi, XAI, dan kebijakan",
    },
]


def apply_chart_theme(fig: go.Figure, title: str = "", height: int = 350) -> go.Figure:
    """Apply consistent surface-integrated styling and tabular numerals to Plotly figures."""
    fig.update_layout(
        title=dict(text=title, font=dict(size=14)) if title else None,
        height=height,
        template="plotly_dark",
        paper_bgcolor="rgba(0,0,0,0)",
        plot_bgcolor="rgba(15, 23, 42, 0.35)",
        font=dict(size=12),
        hovermode="x unified" if not fig.layout.hovermode else fig.layout.hovermode,
        margin=dict(l=24, r=20, t=46 if title else 28, b=30),
    )
    fig.update_xaxes(gridcolor="rgba(148, 163, 184, 0.14)", zerolinecolor="rgba(148, 163, 184, 0.2)")
    fig.update_yaxes(gridcolor="rgba(148, 163, 184, 0.14)", zerolinecolor="rgba(148, 163, 184, 0.2)")
    return fig


def inject_custom_css() -> None:
    """Inject coherent shape scale, tabular numerals, focus rings, and theme-safe surfaces."""
    st.markdown(
        """
        <style>
        .block-container {
            padding-top: 1.15rem;
            padding-bottom: 2.25rem;
            max-width: 1460px;
        }
        h2, h3, h4 {
            margin-top: 1.25rem;
            margin-bottom: 0.45rem;
            letter-spacing: -0.01em;
        }
        p, li {
            line-height: 1.55;
        }
        [data-testid="stMetricValue"],
        [data-testid="stDataFrame"],
        .satria-meta {
            font-variant-numeric: tabular-nums;
        }
        button:focus-visible,
        input:focus-visible,
        select:focus-visible,
        [role="radiogroup"] label:focus-visible {
            outline: 2px solid #3776AB !important;
            outline-offset: 2px !important;
        }
        .satria-header {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 0.75rem;
            padding: 0.85rem 1.15rem;
            border-radius: 10px;
            border: 1px solid rgba(55, 118, 171, 0.45);
            background-color: #131c31;
            color: #f8fafc;
            margin-bottom: 1rem;
        }
        .satria-brand {
            display: flex;
            align-items: center;
            gap: 0.85rem;
        }
        .satria-brand img {
            width: 40px;
            height: 40px;
            object-fit: contain;
            border-radius: 6px;
            background: #ffffff;
            padding: 2px;
            border: 1px solid rgba(255, 212, 59, 0.5);
        }
        .satria-title {
            font-weight: 800;
            letter-spacing: 0.02em;
            color: #FFD43B;
            font-size: 1.05rem;
            margin: 0;
        }
        .satria-subtitle {
            font-size: 0.8rem;
            color: #cbd5e1;
            margin: 0.1rem 0 0 0;
        }
        .satria-meta {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 0.5rem;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            font-size: 0.76rem;
            color: #e2e8f0;
        }
        .satria-meta-item {
            padding: 0.25rem 0.6rem;
            border-radius: 6px;
            border: 1px solid rgba(55, 118, 171, 0.45);
            background-color: #0b1120;
            color: #e2e8f0;
        }
        .satria-card {
            padding: 1rem 1.15rem;
            border-radius: 10px;
            border: 1px solid rgba(55, 118, 171, 0.35);
            background-color: var(--secondary-background-color, #131c31);
            color: var(--text-color, #f8fafc);
            margin-bottom: 0.75rem;
        }
        .satria-card h4 {
            margin: 0 0 0.45rem 0;
            font-size: 0.95rem;
            color: var(--text-color, #f8fafc);
        }
        .satria-card p, .satria-card li {
            color: var(--text-color, #e2e8f0);
        }
        .satria-card-label {
            font-size: 0.76rem;
            font-weight: 600;
            color: #94a3b8;
            margin: 0 0 0.25rem 0;
        }
        .satria-footer {
            margin-top: 2rem;
            padding-top: 0.85rem;
            border-top: 1px solid rgba(55, 118, 171, 0.3);
            display: flex;
            flex-wrap: wrap;
            justify-content: space-between;
            gap: 0.5rem;
            font-size: 0.75rem;
            color: #94a3b8;
        }
        </style>
        """,
        unsafe_allow_html=True,
    )


def _logo_data_uri() -> str:
    if LOGO_PATH.is_file():
        encoded = base64.b64encode(LOGO_PATH.read_bytes()).decode("ascii")
        return f"data:image/png;base64,{encoded}"
    return ""


def render_header(selected_name: str, selected_lat: float, selected_lon: float) -> None:
    """Render clean Pythonic header bar with active coordinates and runtime version."""
    logo_uri = _logo_data_uri()
    logo_html = f'<img src="{logo_uri}" width="40" height="40" alt="Logo SATRIA-PV" />' if logo_uri else ""
    py_ver = f"{sys.version_info.major}.{sys.version_info.minor}"
    st.markdown(
        f"""
        <div class="satria-header">
            <div class="satria-brand">
                {logo_html}
                <div>
                    <p class="satria-title">SATRIA-PV</p>
                    <p class="satria-subtitle">Pusat Studi Energi Terbarukan, Universitas Padjadjaran · Kepmen ESDM 296K/2023</p>
                </div>
            </div>
            <div class="satria-meta">
                <span class="satria-meta-item">{selected_name} ({selected_lat:.4f}°, {selected_lon:.4f}°)</span>
                <span class="satria-meta-item">Python {py_ver} · Streamlit + FastAPI</span>
            </div>
        </div>
        """,
        unsafe_allow_html=True,
    )


def render_footer() -> None:
    """Render unified application footer."""
    st.markdown(
        """
        <div class="satria-footer">
            <span>SATRIA-PV: Site-Adaptive Tropical Resilient Intelligent Architecture for Photovoltaics</span>
            <span>Kepmen ESDM 296K/2023 · RPJMN 2025-2029</span>
        </div>
        """,
        unsafe_allow_html=True,
    )
