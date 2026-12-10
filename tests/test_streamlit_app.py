"""Smoke tests for Streamlit 5-step Web UI using Streamlit AppTest."""

from pathlib import Path
from streamlit.testing.v1 import AppTest

from satria_pv.services.analysis_service import execute_full_analysis

APP_PATH = str(Path(__file__).resolve().parents[1] / "streamlit_app.py")


def test_streamlit_renders_all_five_steps_without_exception():
    at = AppTest.from_file(APP_PATH, default_timeout=30)
    at.run()
    assert not at.exception

    # Pre-populate offline analysis result to verify Steps 3, 4, 5 rendering cleanly
    sample_result = execute_full_analysis(
        latitude=-10.1772,
        longitude=123.6070,
        region_name="Kupang, NTT",
        start_date="2024-01-01",
        end_date="2024-01-20",
        offline_mode=True,
        n_trials=3,
    )
    at.session_state["analysis_result"] = sample_result

    for step_id in ("data", "visualize", "training", "prescriptive"):
        at.session_state["active_menu"] = step_id
        at.run()
        assert not at.exception

    for view in ("model", "energy", "xai"):
        at.session_state["active_menu"] = "prescriptive"
        at.session_state["prescriptive_view"] = view
        at.run()
        assert not at.exception
