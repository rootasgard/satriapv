"""Smoke and interaction tests for Streamlit 5-step Web UI using Streamlit AppTest."""

from pathlib import Path
import plotly.graph_objects as go
from streamlit.testing.v1 import AppTest

from satria_pv.services.analysis_service import execute_full_analysis
from satria_pv.ui.step_training import _format_arrhenius_equation
from satria_pv.ui.styles import apply_chart_theme

APP_PATH = str(Path(__file__).resolve().parents[1] / "streamlit_app.py")

SAMPLE_TELEMETRY = {
    "source": "Open-Meteo Archive",
    "temporal_resolution": "daily",
    "rows": [
        {"timestamp": "2024-01-01", "GHI": 210.5, "Ta": 28.4, "RH": 78.0, "UV_B": 0.9, "wind_speed": 2.4},
        {"timestamp": "2024-01-02", "GHI": 245.0, "Ta": 29.1, "RH": 74.0, "UV_B": 1.1, "wind_speed": 2.8},
        {"timestamp": "2024-01-03", "GHI": 195.2, "Ta": 27.9, "RH": 81.0, "UV_B": 0.7, "wind_speed": 1.9},
    ],
}


def test_chart_theme_uses_compact_left_aligned_titles():
    fig = apply_chart_theme(go.Figure(), title="Yield energi bulanan")

    assert fig.layout.title.text == "Yield energi bulanan"
    assert fig.layout.title.xanchor == "left"
    assert fig.layout.margin.t == 54


def test_chart_theme_supports_light_mode():
    fig = apply_chart_theme(go.Figure(), title="Distribusi sampel", light_mode=True)

    assert fig.layout.plot_bgcolor == "rgba(248, 250, 252, 0.9)"
    assert fig.layout.title.font.color == "#0F172A"


def test_arrhenius_equation_escapes_percent_in_text():
    equation = _format_arrhenius_equation(0.45, 1.25e7, 1.0, 0.5)

    assert r"\text{\%/thn}" in equation


def test_sidebar_theme_toggle_updates_session_state():
    at = AppTest.from_file(APP_PATH, default_timeout=30)
    at.run()

    assert not at.exception
    assert len(at.toggle) == 1
    at.toggle[0].set_value(True).run()

    assert not at.exception
    assert at.session_state["light_theme_enabled"] is True


def test_prescriptive_view_selector_is_not_duplicated_in_sidebar():
    at = AppTest.from_file(APP_PATH, default_timeout=30)
    at.session_state["active_menu"] = "prescriptive"
    at.run()

    assert not at.exception
    assert not any(selectbox.label == "Panel aktif" for selectbox in at.selectbox)


def test_streamlit_renders_all_five_steps_without_exception():
    at = AppTest.from_file(APP_PATH, default_timeout=30)
    at.run()
    assert not at.exception

    sample_result = execute_full_analysis(
        latitude=-10.1772,
        longitude=123.6070,
        region_name="Kupang, NTT",
        start_date="2024-01-01",
        end_date="2024-01-20",
        offline_mode=True,
        n_trials=3,
    )
    at.session_state["open_meteo_data"] = SAMPLE_TELEMETRY
    at.session_state["analysis_result"] = sample_result

    for step_id in ("data", "visualize", "training", "prescriptive"):
        at.session_state["active_menu"] = step_id
        at.run()
        assert not at.exception

    # Verify Step 4 renders Table 3.1 benchmark, non-zero Arrhenius kinetics & exponential curve
    at.session_state["active_menu"] = "training"
    at.run()
    assert not at.exception
    assert len(at.dataframe) >= 2
    k_metrics = [m for m in at.metric if m.label == "Rata-rata kinetik k (siang)"]
    assert len(k_metrics) == 1
    assert not k_metrics[0].value.startswith("0.0000")
    assert sample_result["arrhenius_curve"]["k_mid"][-1] > sample_result["arrhenius_curve"]["k_mid"][0] * 10.0

    # Verify all 3 Step 5 subviews (3D+Table 3.2, Energy+25yr Decay, XAI+SDGs)
    for view in ("model", "energy", "xai"):
        at.session_state["active_menu"] = "prescriptive"
        at.session_state["prescriptive_view"] = view
        at.run()
        assert not at.exception


def test_streamlit_repeated_dynamic_training_runs():
    at = AppTest.from_file(APP_PATH, default_timeout=45)
    at.session_state["active_menu"] = "training"
    at.session_state["offline_mode"] = True
    at.run()
    assert not at.exception

    # Run 1: click initial train button (sidebar + main CTA both labeled consistently)
    train_buttons = [b for b in at.button if b.label == "Latih model ensemble"]
    assert len(train_buttons) == 2
    train_buttons[-1].click()
    at.run()
    assert not at.exception
    first_run_id = at.session_state["analysis_result"]["training_metrics"]["run_id"]
    assert len(at.session_state["training_history"]) == 1

    # Run 2: click "Latih ulang model" button to verify repeated dynamic execution
    retrain_buttons = [b for b in at.button if b.label == "Latih ulang model"]
    assert len(retrain_buttons) >= 1
    retrain_buttons[-1].click()
    at.run()
    assert not at.exception
    second_run_id = at.session_state["analysis_result"]["training_metrics"]["run_id"]
    assert second_run_id != first_run_id
    assert len(at.session_state["training_history"]) == 2


def test_streamlit_step2_date_validation_error():
    from datetime import date

    at = AppTest.from_file(APP_PATH, default_timeout=30)
    at.session_state["active_menu"] = "data"
    at.session_state["open_meteo_start"] = date(2024, 12, 31)
    at.session_state["open_meteo_end"] = date(2024, 1, 1)
    at.run()
    assert not at.exception

    fetch_btns = [b for b in at.button if b.label == "Ambil Open-Meteo"]
    assert len(fetch_btns) == 1
    fetch_btns[0].click()
    at.run()
    assert not at.exception
    assert "Tanggal mulai harus lebih awal" in (at.session_state["open_meteo_error"] or "")

