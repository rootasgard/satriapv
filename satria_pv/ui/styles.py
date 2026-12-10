"""Shared UI constants, Pythonic CSS styling, and header/footer components for SATRIA-PV."""

import base64
from pathlib import Path
import sys
from typing import Dict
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
        "label": "1. Pilih Lokasi",
        "desc": "Titik geospasial & sentra silika",
    },
    {
        "id": "data",
        "label": "2. Dataset Spasial",
        "desc": "NASA POWER, Open-Meteo, BMKG",
    },
    {
        "id": "visualize",
        "label": "3. Visualisasi Grafik",
        "desc": "Grafik deret waktu telemetri",
    },
    {
        "id": "training",
        "label": "4. Model Training",
        "desc": "Faiman, Arrhenius & Ensemble ML",
    },
    {
        "id": "prescriptive",
        "label": "5. Hasil Preskriptif",
        "desc": "SHJ 3D, Yield, XAI, Kebijakan",
    },
]


def inject_custom_css() -> None:
    """Inject Python-distinctive scientific engineering CSS for Streamlit."""
    st.markdown(
        """
        <style>
        .block-container {
            padding-top: 1rem;
            padding-bottom: 2rem;
            max-width: 1500px;
        }
        .satria-header {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 0.75rem;
            padding: 0.85rem 1.15rem;
            border-radius: 0.85rem;
            border: 1px solid rgba(55, 118, 171, 0.55);
            border-top: 3px solid #FFD43B;
            background: linear-gradient(135deg, rgba(13, 24, 41, 0.98), rgba(23, 42, 69, 0.94));
            color: #f8fafc;
            margin-bottom: 1rem;
            box-shadow: 0 8px 24px rgba(2, 6, 23, 0.25);
        }
        .satria-brand {
            display: flex;
            align-items: center;
            gap: 0.85rem;
        }
        .satria-brand img {
            width: 42px;
            height: 42px;
            object-fit: contain;
            border-radius: 0.55rem;
            background: rgba(255, 255, 255, 0.96);
            padding: 2px;
            border: 1px solid rgba(255, 212, 59, 0.6);
        }
        .satria-title {
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            font-weight: 800;
            letter-spacing: 0.06em;
            color: #FFD43B;
            font-size: 1.05rem;
            margin: 0;
        }
        .satria-title span {
            color: #60a5fa;
        }
        .satria-subtitle {
            font-size: 0.77rem;
            color: #cbd5e1;
            margin: 0.1rem 0 0 0;
        }
        .satria-py-pill {
            display: inline-flex;
            align-items: center;
            gap: 0.35rem;
            padding: 0.26rem 0.65rem;
            border-radius: 999px;
            font-size: 0.72rem;
            font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
            font-weight: 700;
            border: 1px solid rgba(55, 118, 171, 0.65);
            background: rgba(55, 118, 171, 0.22);
            color: #93c5fd;
        }
        .satria-coord-pill {
            display: inline-flex;
            align-items: center;
            gap: 0.35rem;
            padding: 0.26rem 0.65rem;
            border-radius: 0.5rem;
            font-size: 0.74rem;
            font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
            font-weight: 700;
            border: 1px solid rgba(255, 212, 59, 0.45);
            background: rgba(255, 212, 59, 0.12);
            color: #fde68a;
        }
        .satria-card {
            padding: 1rem 1.15rem;
            border-radius: 0.75rem;
            border: 1px solid rgba(55, 118, 171, 0.35);
            border-left: 3px solid #3776AB;
            background: rgba(15, 23, 42, 0.65);
            margin-bottom: 0.75rem;
        }
        .satria-stack-strip {
            display: flex;
            flex-wrap: wrap;
            gap: 0.4rem;
            margin-bottom: 0.85rem;
        }
        .satria-tech-tag {
            font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
            font-size: 0.68rem;
            padding: 0.16rem 0.5rem;
            border-radius: 0.35rem;
            border: 1px solid rgba(148, 163, 184, 0.25);
            background: rgba(30, 41, 59, 0.65);
            color: #cbd5e1;
        }
        .satria-footer {
            margin-top: 2rem;
            padding-top: 0.85rem;
            border-top: 1px solid rgba(55, 118, 171, 0.3);
            display: flex;
            flex-wrap: wrap;
            justify-content: space-between;
            gap: 0.5rem;
            font-size: 0.74rem;
            font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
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
    """Render Pythonic scientific header bar."""
    logo_uri = _logo_data_uri()
    logo_html = f'<img src="{logo_uri}" alt="Logo SATRIA-PV" />' if logo_uri else ""
    py_ver = f"{sys.version_info.major}.{sys.version_info.minor}"
    st.markdown(
        f"""
        <div class="satria-header">
            <div class="satria-brand">
                {logo_html}
                <div>
                    <p class="satria-title">SATRIA-PV <span>// python=={py_ver}</span></p>
                    <p class="satria-subtitle">Universitas Padjadjaran - Pusat Studi Energi Terbarukan · Kepmen ESDM 296K/2023</p>
                </div>
            </div>
            <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.5rem;">
                <span class="satria-coord-pill">📍 {selected_name} ({selected_lat:.4f}°, {selected_lon:.4f}°)</span>
                <span class="satria-py-pill">🐍 Full-Python · Streamlit + FastAPI</span>
            </div>
        </div>
        <div class="satria-stack-strip">
            <span class="satria-tech-tag">streamlit</span>
            <span class="satria-tech-tag">plotly 2D/3D</span>
            <span class="satria-tech-tag">folium</span>
            <span class="satria-tech-tag">scipy / numpy / pandas</span>
            <span class="satria-tech-tag">xgboost + lightgbm</span>
            <span class="satria-tech-tag">optuna</span>
            <span class="satria-tech-tag">shap + lime</span>
            <span class="satria-tech-tag">fastapi</span>
        </div>
        """,
        unsafe_allow_html=True,
    )


def render_footer() -> None:
    """Render unified Pythonic footer."""
    st.markdown(
        """
        <div class="satria-footer">
            <span>satria_pv • Site-Adaptive Tropical Resilient Intelligent Architecture for Photovoltaics</span>
            <span>Kepmen ESDM 296K/2023 • RPJMN 2025-2029 • Deployable on VPS (Docker/Uvicorn) &amp; Streamlit Cloud</span>
        </div>
        """,
        unsafe_allow_html=True,
    )
