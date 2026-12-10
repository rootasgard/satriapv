"""Shared UI constants, Pythonic styling, and header/footer components for SATRIA-PV."""

import base64
from pathlib import Path
import sys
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
            padding-top: 1.2rem;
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

        /* SATRIA-PV App Shell Header */
        .satria-shell {
            background: linear-gradient(135deg, #1B2336 0%, #162033 100%);
            border: 1px solid var(--satria-border);
            border-top: 3px solid var(--satria-accent);
            border-radius: 10px;
            padding: 1rem 1.25rem 0.85rem 1.25rem;
            margin-bottom: 1.1rem;
        }
        .satria-shell-top {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 1rem;
        }
        .satria-brand {
            display: flex;
            align-items: center;
            gap: 0.95rem;
        }
        .satria-brand img {
            width: 44px;
            height: 44px;
            object-fit: contain;
            border-radius: 8px;
            background: #F8FAFC;
            padding: 3px;
            border: 1px solid var(--satria-border-strong);
            flex-shrink: 0;
        }
        .satria-title-row {
            display: flex;
            flex-wrap: wrap;
            align-items: baseline;
            gap: 0.65rem;
        }
        .satria-h1 {
            font-family: 'Fira Code', monospace !important;
            font-size: 1.4rem !important;
            font-weight: 700 !important;
            letter-spacing: 0.04em !important;
            color: var(--satria-fg) !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            line-height: 1.2 !important;
        }
        .satria-tag {
            font-family: 'Fira Code', monospace;
            font-size: 0.7rem;
            font-weight: 600;
            letter-spacing: 0.04em;
            text-transform: uppercase;
            color: #22C55E;
            background: rgba(34, 197, 94, 0.12);
            border: 1px solid rgba(34, 197, 94, 0.35);
            border-radius: 4px;
            padding: 0.12rem 0.45rem;
        }
        .satria-subtitle {
            font-size: 0.84rem;
            color: var(--satria-muted-fg);
            margin: 0.25rem 0 0 0;
        }
        .satria-telemetry-strip {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 1.15rem;
            font-size: 0.8rem;
            color: var(--satria-fg);
            border-left: 1px solid var(--satria-border);
            padding-left: 1.15rem;
        }
        .satria-kv-label {
            display: block;
            font-size: 0.68rem;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            color: var(--satria-muted-fg);
        }
        .satria-kv-val {
            font-family: 'Fira Code', monospace;
            font-variant-numeric: tabular-nums;
            font-weight: 600;
            color: var(--satria-fg);
            font-size: 0.82rem;
        }
        .satria-stepper {
            display: grid;
            grid-template-columns: repeat(5, minmax(0, 1fr));
            gap: 0.5rem;
            margin-top: 0.9rem;
            padding-top: 0.75rem;
            border-top: 1px solid var(--satria-border);
        }
        .satria-step-pill {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 0.4rem;
            padding: 0.42rem 0.65rem;
            border-radius: 6px;
            border: 1px solid var(--satria-border);
            background-color: var(--satria-bg);
            font-size: 0.76rem;
            color: var(--satria-muted-fg);
        }
        .satria-step-pill.is-done {
            border-color: rgba(34, 197, 94, 0.45);
            color: #E2E8F0;
        }
        .satria-step-pill.is-active {
            border-color: var(--satria-accent);
            background-color: rgba(34, 197, 94, 0.12);
            color: var(--satria-fg);
            font-weight: 600;
        }
        .satria-step-dot {
            width: 7px;
            height: 7px;
            border-radius: 999px;
            background-color: var(--satria-border-strong);
            flex-shrink: 0;
        }
        .satria-step-pill.is-done .satria-step-dot {
            background-color: #38BDF8;
        }
        .satria-step-pill.is-active .satria-step-dot {
            background-color: var(--satria-accent);
        }
        @media (max-width: 900px) {
            .satria-telemetry-strip {
                border-left: none;
                padding-left: 0;
                border-top: 1px solid var(--satria-border);
                padding-top: 0.65rem;
                width: 100%;
            }
            .satria-stepper {
                grid-template-columns: repeat(2, minmax(0, 1fr));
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


def _logo_data_uri() -> str:
    if LOGO_PATH.is_file():
        encoded = base64.b64encode(LOGO_PATH.read_bytes()).decode("ascii")
        return f"data:image/png;base64,{encoded}"
    return ""


def render_header(
    selected_name: str,
    selected_lat: float,
    selected_lon: float,
    active_step: str = "location",
    step_status: Optional[Dict[str, bool]] = None,
    source_mode: str = "",
) -> None:
    """Render structured OLED Dark Mode App Shell header with semantic H1, coordinates, and 5-step progress."""
    logo_uri = _logo_data_uri()
    logo_html = f'<img src="{logo_uri}" width="44" height="44" alt="Logo SATRIA-PV" />' if logo_uri else ""
    py_ver = f"{sys.version_info.major}.{sys.version_info.minor}"
    status_map = step_status or {}

    step_pills_html = []
    for step in WORKFLOW_STEPS:
        sid = step["id"]
        classes = ["satria-step-pill"]
        if sid == active_step:
            classes.append("is-active")
        elif status_map.get(sid):
            classes.append("is-done")
        step_pills_html.append(
            f'<div class="{" ".join(classes)}">'
            f'<span>{step["label"]}</span>'
            f'<span class="satria-step-dot"></span>'
            f"</div>"
        )

    runtime_badge = source_mode if source_mode else f"Python {py_ver} · Streamlit + FastAPI"
    st.markdown(
        f"""
        <header class="satria-shell">
            <div class="satria-shell-top">
                <div class="satria-brand">
                    {logo_html}
                    <div>
                        <div class="satria-title-row">
                            <h1 class="satria-h1">SATRIA-PV</h1>
                            <span class="satria-tag">SHJ Prescriptive DSS</span>
                        </div>
                        <p class="satria-subtitle">
                            Site-Adaptive Tropical Resilient Intelligent Architecture for Photovoltaics · Kepmen ESDM 296K/2023
                        </p>
                    </div>
                </div>
                <div class="satria-telemetry-strip">
                    <div>
                        <span class="satria-kv-label">Lokasi Kajian</span>
                        <span class="satria-kv-val">{selected_name}</span>
                    </div>
                    <div>
                        <span class="satria-kv-label">Koordinat</span>
                        <span class="satria-kv-val">{selected_lat:.4f}°, {selected_lon:.4f}°</span>
                    </div>
                    <div>
                        <span class="satria-kv-label">Runtime</span>
                        <span class="satria-kv-val">{runtime_badge}</span>
                    </div>
                </div>
            </div>
            <div class="satria-stepper">
                {"".join(step_pills_html)}
            </div>
        </header>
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
