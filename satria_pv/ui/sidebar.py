"""Workflow sidebar navigation and per-step configuration controls."""

from typing import Callable
import streamlit as st

from satria_pv.ui.styles import PARAM_CONFIGS, WORKFLOW_STEPS


def render_sidebar(on_trigger_training: Callable[[], None]) -> str:
    """Render 5-step engineering workflow sidebar and return active step id."""
    with st.sidebar:
        st.markdown("### 🧭 Alur Rekayasa SATRIA-PV")

        step_status = {
            "location": bool(st.session_state.selected_lat and st.session_state.selected_lon),
            "data": bool(
                (st.session_state.nasa_data and st.session_state.nasa_data.get("rows"))
                or (st.session_state.open_meteo_data and st.session_state.open_meteo_data.get("rows"))
                or (st.session_state.bmkg_data and st.session_state.bmkg_data.get("rows"))
            ),
            "visualize": bool(
                (st.session_state.nasa_data and st.session_state.nasa_data.get("rows"))
                or (st.session_state.open_meteo_data and st.session_state.open_meteo_data.get("rows"))
                or (st.session_state.bmkg_data and st.session_state.bmkg_data.get("rows"))
                or st.session_state.analysis_result
            ),
            "training": bool(st.session_state.analysis_result),
            "prescriptive": bool(st.session_state.analysis_result),
        }

        step_ids = [s["id"] for s in WORKFLOW_STEPS]
        current_idx = step_ids.index(st.session_state.active_menu)
        st.progress((current_idx + 1) / len(WORKFLOW_STEPS))
        st.caption(f"Step {current_idx + 1} dari {len(WORKFLOW_STEPS)}")

        def _format_step(step_id: str) -> str:
            step_meta = next(s for s in WORKFLOW_STEPS if s["id"] == step_id)
            prefix = "✅ " if step_status.get(step_id) else "○ "
            return f"{prefix}{step_meta['label']}"

        selected_step = st.radio(
            "Tahapan Analisis",
            options=step_ids,
            index=current_idx,
            format_func=_format_step,
            label_visibility="collapsed",
        )
        if selected_step != st.session_state.active_menu:
            st.session_state.active_menu = selected_step
            st.rerun()

        active_meta = next(s for s in WORKFLOW_STEPS if s["id"] == selected_step)
        st.caption(f"_{active_meta['desc']}_")
        st.divider()

        # Per-step contextual configuration
        if selected_step == "location":
            st.markdown("#### Koordinat Lokasi")
            lat = st.number_input(
                "Latitude",
                min_value=-90.0,
                max_value=90.0,
                value=float(st.session_state.selected_lat),
                step=0.01,
                format="%.4f",
            )
            lon = st.number_input(
                "Longitude",
                min_value=-180.0,
                max_value=180.0,
                value=float(st.session_state.selected_lon),
                step=0.01,
                format="%.4f",
            )
            if abs(lat - st.session_state.selected_lat) > 1e-6 or abs(lon - st.session_state.selected_lon) > 1e-6:
                st.session_state.selected_lat = float(lat)
                st.session_state.selected_lon = float(lon)
                st.session_state.selected_name = f"Titik {lat:.4f}, {lon:.4f}"
                st.session_state.analysis_result = None
                st.session_state.bmkg_districts = []
                st.session_state.bmkg_adm4 = ""
                st.rerun()
            st.caption("Klik langsung pada peta Folium di sebelah kanan atau ketik koordinat.")

        elif selected_step == "data":
            st.markdown("#### Parameter Telemetri Spasial")
            col_a, col_b = st.columns(2)
            with col_a:
                if st.button("Pilih Semua", use_container_width=True):
                    st.session_state.selected_params = ["GHI", "UV_B", "Ta", "RH", "wind_speed"]
                    st.rerun()
            with col_b:
                if st.button("Default (3)", use_container_width=True):
                    st.session_state.selected_params = ["GHI", "Ta", "RH"]
                    st.rerun()

            chosen = []
            for param_id, meta in PARAM_CONFIGS.items():
                checked = st.checkbox(
                    f"{meta['label']} ({meta['unit']})",
                    value=param_id in st.session_state.selected_params,
                    key=f"sidebar_param_{param_id}",
                )
                if checked:
                    chosen.append(param_id)
            st.session_state.selected_params = chosen or ["GHI"]

        elif selected_step == "visualize":
            st.markdown("#### Sumber Grafik")
            source_options = {
                "all": "Semua Sumber",
                "open-meteo": "Open-Meteo",
                "nasa-power": "NASA POWER",
                "bmkg": "BMKG",
                "training": "Data Training",
            }
            chosen_tab = st.selectbox(
                "Sumber API",
                options=list(source_options.keys()),
                index=list(source_options.keys()).index(st.session_state.chart_source_tab),
                format_func=lambda k: source_options[k],
            )
            st.session_state.chart_source_tab = chosen_tab

        elif selected_step == "training":
            st.markdown("#### Konfigurasi Training ML")
            arch_options = {
                "ensemble": "Two-Stage Ensemble (Auto Sumber)",
                "open-meteo": "Open-Meteo ERA5",
                "nasa-power": "NASA POWER",
            }
            st.session_state.training_architecture = st.selectbox(
                "Sumber Data Pelatihan",
                options=list(arch_options.keys()),
                index=list(arch_options.keys()).index(st.session_state.training_architecture),
                format_func=lambda k: arch_options[k],
            )
            st.session_state.n_trials = st.slider(
                "Iterasi Kalibrasi Optuna (TPE)",
                min_value=3,
                max_value=20,
                value=int(st.session_state.n_trials),
            )
            st.session_state.offline_mode = st.checkbox(
                "Mode Simulasi Fisis Offline",
                value=bool(st.session_state.offline_mode),
                help="Gunakan model iklim tropis sintetis terkalibrasi tanpa koneksi API eksternal.",
            )
            if st.button("▶ Latih Model Sekarang", type="primary", use_container_width=True):
                on_trigger_training()

        elif selected_step == "prescriptive":
            st.markdown("#### Tampilan Preskriptif")
            view_options = {
                "model": "Model Rekayasa SHJ (3D)",
                "energy": "Proyeksi Energi Terbarukan",
                "xai": "Explainable AI & Kebijakan",
            }
            st.session_state.prescriptive_view = st.selectbox(
                "Panel Aktif",
                options=list(view_options.keys()),
                index=list(view_options.keys()).index(st.session_state.prescriptive_view),
                format_func=lambda k: view_options[k],
            )
            if st.button("🔄 Perbarui Preskripsi", use_container_width=True):
                on_trigger_training()

        st.divider()
        nav_col1, nav_col2 = st.columns(2)
        with nav_col1:
            if current_idx > 0 and st.button("← Sebelumnya", use_container_width=True):
                st.session_state.active_menu = step_ids[current_idx - 1]
                st.rerun()
        with nav_col2:
            if current_idx < len(step_ids) - 1 and st.button("Berikutnya →", use_container_width=True):
                st.session_state.active_menu = step_ids[current_idx + 1]
                st.rerun()

    return selected_step
