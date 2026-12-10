"""
SATRIA-PV: Streamlit Web UI Entrypoint
Aplikasi web full-Python terpadu (5-step engineering workflow).
"""

from datetime import date
import streamlit as st

from satria_pv.ui.sidebar import render_sidebar
from satria_pv.ui.step_charts import render_charts_step
from satria_pv.ui.step_data import render_data_step
from satria_pv.ui.step_location import render_location_step
from satria_pv.ui.step_prescriptive import render_prescriptive_step
from satria_pv.ui.step_training import render_training_step, run_training_pipeline
from satria_pv.ui.styles import (
    FAVICON_PATH,
    inject_custom_css,
    render_footer,
    render_header,
)


def _init_session_state() -> None:
    defaults = {
        "active_menu": "location",
        "selected_lat": -10.1772,
        "selected_lon": 123.6070,
        "selected_name": "Kupang, Nusa Tenggara Timur",
        "selected_params": ["GHI", "Ta", "RH", "UV_B"],
        "nasa_data": None,
        "nasa_error": None,
        "nasa_start": date(2024, 1, 1),
        "nasa_end": date(2024, 12, 31),
        "nasa_temporal": "daily",
        "open_meteo_data": None,
        "open_meteo_error": None,
        "open_meteo_start": date(2024, 1, 1),
        "open_meteo_end": date(2024, 12, 31),
        "open_meteo_temporal": "daily",
        "bmkg_data": None,
        "bmkg_error": None,
        "bmkg_adm4": "53.71.01.1001",
        "bmkg_districts": [],
        "bmkg_district_key": "",
        "training_architecture": "ensemble",
        "n_trials": 5,
        "offline_mode": False,
        "chart_source_tab": "all",
        "prescriptive_view": "model",
        "analysis_result": None,
        "analysis_error": None,
        "place_search_results": [],
    }
    for key, value in defaults.items():
        if key not in st.session_state:
            st.session_state[key] = value


def main() -> None:
    page_icon = str(FAVICON_PATH) if FAVICON_PATH.is_file() else "☀️"
    st.set_page_config(
        page_title="SATRIA-PV · Full Python Solar SHJ DSS",
        page_icon=page_icon,
        layout="wide",
        initial_sidebar_state="expanded",
    )

    _init_session_state()
    inject_custom_css()

    active_step = render_sidebar(on_trigger_training=run_training_pipeline)

    render_header(
        selected_name=st.session_state.selected_name,
        selected_lat=st.session_state.selected_lat,
        selected_lon=st.session_state.selected_lon,
    )

    if st.session_state.analysis_error:
        st.error(st.session_state.analysis_error)

    if active_step == "location":
        render_location_step()
    elif active_step == "data":
        render_data_step()
    elif active_step == "visualize":
        render_charts_step()
    elif active_step == "training":
        render_training_step()
    elif active_step == "prescriptive":
        render_prescriptive_step()

    render_footer()


if __name__ == "__main__":
    main()
