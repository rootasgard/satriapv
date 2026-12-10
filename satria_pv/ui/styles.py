"""Shared UI constants, Pythonic styling, and footer component for SATRIA-PV."""

from pathlib import Path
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
    """Apply OLED dark engineering surface styling and tabular numerals to Plotly figures."""
    fig.update_layout(
        title=dict(text=title, font=dict(size=14, family="Fira Sans, sans-serif", color="#F8FAFC")) if title else None,
        height=height,
        template="plotly_dark",
        paper_bgcolor="rgba(0,0,0,0)",
        plot_bgcolor="rgba(15, 23, 42, 0.55)",
        font=dict(size=12, family="Fira Sans, sans-serif", color="#E2E8F0"),
        hoverlabel=dict(
            bgcolor="#1B2336",
            bordercolor="#475569",
            font=dict(family="Fira Code, monospace", size=12, color="#F8FAFC"),
        ),
        hovermode="x unified" if not fig.layout.hovermode else fig.layout.hovermode,
        margin=dict(l=24, r=20, t=46 if title else 28, b=30),
    )
    fig.update_xaxes(
        gridcolor="rgba(148, 163, 184, 0.14)",
        zerolinecolor="rgba(148, 163, 184, 0.24)",
        linecolor="#334155",
        tickfont=dict(family="Fira Code, monospace", size=11, color="#94A3B8"),
    )
    fig.update_yaxes(
        gridcolor="rgba(148, 163, 184, 0.14)",
        zerolinecolor="rgba(148, 163, 184, 0.24)",
        linecolor="#334155",
        tickfont=dict(family="Fira Code, monospace", size=11, color="#94A3B8"),
    )
    return fig


def inject_custom_css() -> None:
    """Inject Fira Sans / Fira Code typography, OLED dark tokens, focus rings, and app-shell CSS."""
    st.markdown(
        """
        <style>
        @import url('https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&family=Fira+Sans:wght@400;500;600;700&display=swap');

        :root {
            --satria-bg: #0F172A;
            --satria-card: #1B2336;
            --satria-elevated: #1E293B;
            --satria-muted: #272F42;
            --satria-border: #334155;
            --satria-border-strong: #475569;
            --satria-accent: #22C55E;
            --satria-accent-hover: #16A34A;
            --satria-fg: #F8FAFC;
            --satria-muted-fg: #94A3B8;
        }

        html, body, [data-testid="stAppViewContainer"] {
            font-family: 'Fira Sans', -apple-system, BlinkMacSystemFont, sans-serif;
            background-color: var(--satria-bg);
            color: var(--satria-fg);
        }

        [data-testid="stHeader"] {
            background-color: rgba(15, 23, 42, 0.72);
            backdrop-filter: blur(8px);
            height: 2.75rem;
        }

        [data-testid="stSidebar"] {
            background-color: var(--satria-card);
            border-right: 1px solid var(--satria-border);
        }

        .block-container {
            padding-top: 2rem;
            padding-bottom: 2.5rem;
            max-width: 1460px;
        }

        h1, h2, h3, h4 {
            font-family: 'Fira Sans', sans-serif;
            letter-spacing: -0.015em;
            color: var(--satria-fg);
        }
        h2 {
            font-size: 1.35rem;
            font-weight: 700;
            margin-top: 0.85rem;
            margin-bottom: 0.35rem;
            padding-bottom: 0.4rem;
            border-bottom: 1px solid var(--satria-border);
        }
        h3 {
            font-size: 1.1rem;
            font-weight: 600;
            margin-top: 1.15rem;
            margin-bottom: 0.4rem;
        }
        h4 {
            font-size: 0.96rem;
            font-weight: 600;
            margin-top: 0.85rem;
            margin-bottom: 0.35rem;
        }
        p, li {
            line-height: 1.58;
        }

        [data-testid="stMetricValue"],
        [data-testid="stDataFrame"],
        code, pre,
        .satria-mono {
            font-family: 'Fira Code', ui-monospace, SFMono-Regular, monospace;
            font-variant-numeric: tabular-nums;
        }

        [data-testid="stMetric"] {
            background-color: var(--satria-card);
            border: 1px solid var(--satria-border);
            border-radius: 8px;
            padding: 0.8rem 0.95rem;
        }
        [data-testid="stMetricLabel"] {
            color: var(--satria-muted-fg);
            font-size: 0.8rem;
            font-weight: 500;
        }
        [data-testid="stMetricValue"] {
            color: var(--satria-fg);
            font-size: 1.35rem;
            font-weight: 600;
        }

        button,
        [role="tab"],
        [data-baseweb="select"],
        [role="radiogroup"] label,
        [data-testid="stCheckbox"] label {
            cursor: pointer;
            transition: border-color 160ms ease, background-color 160ms ease, color 160ms ease;
        }

        button[kind="primary"] {
            background-color: var(--satria-accent) !important;
            color: #0F172A !important;
            border: 1px solid var(--satria-accent) !important;
            font-weight: 600 !important;
        }
        button[kind="primary"]:hover {
            background-color: var(--satria-accent-hover) !important;
            border-color: var(--satria-accent-hover) !important;
            color: #0F172A !important;
        }

        [data-baseweb="tab-list"] {
            gap: 0.35rem;
            border-bottom: 1px solid var(--satria-border);
        }
        [data-baseweb="tab"] {
            padding: 0.5rem 0.9rem;
            border-radius: 6px 6px 0 0;
            color: var(--satria-muted-fg);
            font-weight: 500;
        }
        [data-baseweb="tab"][aria-selected="true"] {
            color: var(--satria-fg);
            background-color: var(--satria-card);
            border-bottom: 2px solid var(--satria-accent);
        }

        button:focus-visible,
        input:focus-visible,
        select:focus-visible,
        [role="tab"]:focus-visible,
        [role="radiogroup"] label:focus-visible {
            outline: 2px solid var(--satria-accent) !important;
            outline-offset: 2px !important;
        }

        @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after {
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
                transition-duration: 0.01ms !important;
            }
        }

        .satria-card {
            padding: 1rem 1.15rem;
            border-radius: 8px;
            border: 1px solid var(--satria-border);
            background-color: var(--satria-card);
            color: var(--satria-fg);
            margin-bottom: 0.75rem;
        }
        .satria-card h4 {
            margin: 0 0 0.45rem 0;
            font-size: 0.95rem;
            color: var(--satria-fg);
        }
        .satria-card p, .satria-card li {
            color: #CBD5E1;
        }
        .satria-card-label {
            font-size: 0.76rem;
            font-weight: 600;
            color: var(--satria-muted-fg);
            margin: 0 0 0.25rem 0;
        }
        .satria-footer {
            margin-top: 2.2rem;
            padding-top: 0.9rem;
            border-top: 1px solid var(--satria-border);
            display: flex;
            flex-wrap: wrap;
            justify-content: space-between;
            gap: 0.5rem;
            font-size: 0.76rem;
            color: var(--satria-muted-fg);
        }
        </style>
        """,
        unsafe_allow_html=True,
    )


def render_footer() -> None:
    """Render unified application footer."""
    st.markdown(
        """
        <footer class="satria-footer">
            <span>SATRIA-PV · Pusat Studi Energi Terbarukan, Universitas Padjadjaran</span>
            <span>Kepmen ESDM 296K/2023 · Hilirisasi Silika Nasional RPJMN 2025-2029</span>
        </footer>
        """,
        unsafe_allow_html=True,
    )
