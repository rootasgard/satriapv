"""Shared UI constants, Pythonic styling, and footer component for SATRIA-PV."""

from pathlib import Path
from typing import Dict, Optional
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


def apply_chart_theme(
    fig: go.Figure,
    title: str = "",
    height: int = 350,
    light_mode: Optional[bool] = None,
) -> go.Figure:
    """Apply the active engineering chart theme and tabular numerals to Plotly figures."""
    if light_mode is None:
        light_mode = bool(st.session_state.get("light_theme_enabled", False))
    palette = {
        "template": "plotly_white" if light_mode else "plotly_dark",
        "plot": "rgba(248, 250, 252, 0.9)" if light_mode else "rgba(15, 23, 42, 0.55)",
        "fg": "#334155" if light_mode else "#E2E8F0",
        "title": "#0F172A" if light_mode else "#F8FAFC",
        "muted": "#64748B" if light_mode else "#94A3B8",
        "grid": "rgba(100, 116, 139, 0.18)" if light_mode else "rgba(148, 163, 184, 0.14)",
        "axis": "#CBD5E1" if light_mode else "#334155",
        "hover_bg": "#FFFFFF" if light_mode else "#1B2336",
        "hover_border": "#CBD5E1" if light_mode else "#475569",
    }
    fig.update_layout(
        title=(
            dict(
                text=title,
                x=0.01,
                xanchor="left",
                y=0.98,
                yanchor="top",
                font=dict(size=15, family="Fira Sans, sans-serif", color=palette["title"]),
            )
            if title
            else None
        ),
        height=height,
        template=palette["template"],
        paper_bgcolor="rgba(0,0,0,0)",
        plot_bgcolor=palette["plot"],
        font=dict(size=12, family="Fira Sans, sans-serif", color=palette["fg"]),
        hoverlabel=dict(
            bgcolor=palette["hover_bg"],
            bordercolor=palette["hover_border"],
            font=dict(
                family="Fira Code, monospace",
                size=12,
                color=palette["title"],
            ),
        ),
        hovermode="x unified" if not fig.layout.hovermode else fig.layout.hovermode,
        margin=dict(l=24, r=20, t=54 if title else 28, b=30),
    )
    fig.update_xaxes(
        gridcolor=palette["grid"],
        zerolinecolor=palette["grid"],
        linecolor=palette["axis"],
        tickfont=dict(family="Fira Code, monospace", size=11, color=palette["muted"]),
    )
    fig.update_yaxes(
        gridcolor=palette["grid"],
        zerolinecolor=palette["grid"],
        linecolor=palette["axis"],
        tickfont=dict(family="Fira Code, monospace", size=11, color=palette["muted"]),
    )
    return fig


def inject_custom_css() -> None:
    """Inject typography, active theme tokens, focus rings, and app-shell CSS."""
    light_mode = bool(st.session_state.get("light_theme_enabled", False))
    st.markdown(
        """
        <style>
        @import url('https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&family=Fira+Sans:wght@400;500;600;700&display=swap');

        :root {
            --satria-bg: #0F172A;
            --satria-card: #1B2336;
            --satria-elevated: #1E293B;
            --satria-muted: #272F42;
            --satria-border: #475569;
            --satria-border-strong: #64748b;
            --satria-accent: #22C55E;
            --satria-accent-hover: #16A34A;
            --satria-fg: #F8FAFC;
            --satria-muted-fg: #94A3B8;
            --satria-header: rgba(15, 23, 42, 0.72);
            --satria-card-muted: #CBD5E1;
            --satria-plot: rgba(27, 35, 54, 0.42);
        }

        html, body, [data-testid="stAppViewContainer"] {
            font-family: 'Fira Sans', -apple-system, BlinkMacSystemFont, sans-serif;
            background-color: var(--satria-bg);
            color: var(--satria-fg);
        }

        [data-testid="stHeader"] {
            background-color: var(--satria-header);
            backdrop-filter: blur(8px);
            height: 2.75rem;
        }

        [data-testid="stSidebar"] {
            background-color: var(--satria-card);
            border-right: 1px solid var(--satria-border);
        }

        .block-container {
            padding: 2rem clamp(1.25rem, 3vw, 2.5rem) 2.5rem;
            max-width: 1440px;
        }

        [data-testid="stSidebar"] [data-testid="stVerticalBlock"] {
            gap: 0.75rem;
        }

        [data-testid="stSidebar"] img {
            display: block;
            margin: 0.25rem auto 0.5rem;
        }

        h1, h2, h3, h4 {
            font-family: 'Fira Sans', sans-serif;
            letter-spacing: -0.015em;
            color: var(--satria-fg);
        }
        h1 {
            font-size: clamp(1.8rem, 2.4vw, 2.35rem);
            font-weight: 700;
            line-height: 1.18;
            margin-bottom: 0.45rem;
        }
        h2 {
            font-size: 1.35rem;
            font-weight: 700;
            line-height: 1.3;
            margin-top: 1rem;
            margin-bottom: 0.5rem;
            padding-bottom: 0.55rem;
            border-bottom: 1px solid rgba(71, 85, 105, 0.65);
        }
        h3 {
            font-size: 1.1rem;
            font-weight: 600;
            margin-top: 1.25rem;
            margin-bottom: 0.5rem;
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
            border-radius: 10px;
            padding: 0.9rem 1rem;
            min-height: 5.2rem;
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
            transition: border-color 180ms ease, background-color 180ms ease, color 180ms ease, transform 180ms ease;
        }
        button {
            border-radius: 8px !important;
        }
        button:hover {
            transform: translateY(-1px);
        }
        button:active {
            transform: translateY(0);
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

        [data-testid="stPlotlyChart"] {
            overflow: hidden;
            border: 1px solid rgba(71, 85, 105, 0.55);
            border-radius: 10px;
            background: var(--satria-plot);
            padding: 0.25rem;
        }

        [data-testid="stDataFrame"] {
            border: 1px solid rgba(71, 85, 105, 0.55);
            border-radius: 10px;
            overflow: hidden;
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
            padding: 1.1rem 1.2rem;
            border-radius: 10px;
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
            color: var(--satria-card-muted);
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

        @media (max-width: 768px) {
            .block-container {
                padding: 1.25rem 1rem 2rem;
            }
            h2 {
                font-size: 1.2rem;
            }
            [data-testid="stMetric"] {
                padding: 0.75rem;
            }
        }
        </style>
        """,
        unsafe_allow_html=True,
    )
    if light_mode:
        st.markdown(
            """
            <style>
            :root {
                --satria-bg: #F8FAFC;
                --satria-card: #FFFFFF;
                --satria-elevated: #F1F5F9;
                --satria-muted: #E2E8F0;
                --satria-border: #CBD5E1;
                --satria-border-strong: #94A3B8;
                --satria-accent: #16A34A;
                --satria-accent-hover: #15803D;
                --satria-fg: #0F172A;
                --satria-muted-fg: #64748B;
                --satria-header: rgba(248, 250, 252, 0.88);
                --satria-card-muted: #475569;
                --satria-plot: rgba(255, 255, 255, 0.72);
            }
            .stApp,
            [data-testid="stAppViewContainer"],
            html, body {
                background-color: var(--satria-bg);
                color: var(--satria-fg);
            }
            [data-testid="stSidebar"] {
                background-color: var(--satria-card);
                color: var(--satria-fg) !important;
            }
            [data-testid="stSidebar"] h1,
            [data-testid="stSidebar"] h2,
            [data-testid="stSidebar"] h3,
            [data-testid="stSidebar"] h4,
            [data-testid="stSidebar"] p,
            [data-testid="stSidebar"] label,
            [data-testid="stSidebar"] [data-testid="stCaptionContainer"],
            [data-testid="stSidebar"] [data-testid="stWidgetLabel"] {
                color: var(--satria-fg) !important;
            }
            [data-testid="stButton"] button[data-testid^="stBaseButton-"] {
                background-color: var(--satria-card) !important;
                color: var(--satria-fg) !important;
                border: 1px solid var(--satria-border) !important;
            }
            [data-testid="stButton"] button[data-testid^="stBaseButton-"] p {
                color: var(--satria-fg) !important;
            }
            [data-testid="stNumberInputContainer"],
            [data-testid="stTextInputRootElement"],
            [data-testid="stDateInput"] [data-baseweb],
            [data-testid="stSelectbox"] [data-baseweb="select"] > div {
                background-color: var(--satria-card) !important;
                border-color: var(--satria-border) !important;
            }
            [data-testid="stNumberInputField"],
            [data-testid="stTextInputField"],
            [data-testid="stDateInput"] input,
            [data-testid="stSelectbox"] input {
                color: var(--satria-fg) !important;
                caret-color: var(--satria-fg);
            }
            [data-testid="stTextInputField"]::placeholder {
                color: var(--satria-muted-fg) !important;
                opacity: 1;
            }
            [data-testid="stAlertContainer"] {
                background-color: var(--satria-elevated) !important;
                border: 1px solid var(--satria-border);
                color: var(--satria-fg) !important;
            }
            [data-testid="stAlertContainer"] p {
                color: var(--satria-fg) !important;
            }
            [data-testid="stMetricValue"] {
                color: var(--satria-fg);
            }
            [data-testid="stMetricLabel"] {
                color: var(--satria-muted-fg);
            }
            [data-testid="stPlotlyChart"] {
                border-color: var(--satria-border);
            }
            [data-baseweb="select"] > div,
            [data-baseweb="input"] > div,
            [data-baseweb="textarea"] {
                background-color: var(--satria-card);
                color: var(--satria-fg);
                border-color: var(--satria-border);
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
