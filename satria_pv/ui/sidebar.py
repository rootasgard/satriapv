"""Workflow sidebar navigation and per-step configuration controls."""

from typing import Callable
import streamlit as st

from satria_pv.ui.styles import PARAM_CONFIGS, WORKFLOW_STEPS


def render_sidebar(on_trigger_training: Callable[[], None]) -> str:
    """Render 5-step engineering workflow sidebar and return active step id."""
    with st.sidebar:
        st.markdown("## Alur kerja SATRIA-PV")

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
        st.caption(f"Langkah {current_idx + 1} dari {len(WORKFLOW_STEPS)}")

        def _format_step(step_id: str) -> str:
            step_meta = next(s for s in WORKFLOW_STEPS if s["id"] == step_id)
            suffix = " (selesai)" if step_status.get(step_id) else ""
            return f"{step_meta['label']}{suffix}"

        selected_step = st.radio(
            "Tahapan analisis",
            options=step_ids,
            index=current_idx,
            format_func=_format_step,
            label_visibility="collapsed",
        )
        if selected_step != st.session_state.active_menu:
            st.session_state.active_menu = selected_step
            st.rerun()

        active_meta = next(s for s in WORKFLOW_STEPS if s["id"] == selected_step)
        st.caption(active_meta["desc"])
        st.divider()

        if selected_step == "location":
            st.markdown("#### Koordinat lokasi")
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
            st.caption("Klik pada peta Folium atau ubah nilai koordinat di atas.")

        elif selected_step == "data":
            st.markdown("#### Parameter telemetri spasial")
            col_a, col_b = st.columns(2)
            with col_a:
                if st.button("Pilih semua", width="stretch"):
                    st.session_state.selected_params = ["GHI", "UV_B", "Ta", "RH", "wind_speed"]
                    st.rerun()
            with col_b:
                if st.button("Default (3)", width="stretch"):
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
            st.markdown("#### Sumber grafik")
            source_options = {
                "all": "Semua sumber",
                "open-meteo": "Open-Meteo",
                "nasa-power": "NASA POWER",
                "bmkg": "BMKG",
                "training": "Data pelatihan",
            }
            chosen_tab = st.selectbox(
                "Sumber data",
                options=list(source_options.keys()),
                index=list(source_options.keys()).index(st.session_state.chart_source_tab),
                format_func=lambda k: source_options[k],
            )
            st.session_state.chart_source_tab = chosen_tab

        elif selected_step == "training":
            st.markdown("#### Konfigurasi pelatihan model")
            arch_options = {
                "ensemble": "Two-Stage Ensemble (otomatis)",
                "open-meteo": "Open-Meteo ERA5 (historis)",
                "nasa-power": "NASA POWER (historis satelit)",
                "bmkg": "BMKG Data Terbuka (prakiraan 3-hari ADM4)",
            }
            st.session_state.training_architecture = st.selectbox(
                "Sumber data pelatihan",
                options=list(arch_options.keys()),
                index=list(arch_options.keys()).index(st.session_state.training_architecture),
                format_func=lambda k: arch_options[k],
            )
            st.session_state.n_trials = st.slider(
                "Iterasi kalibrasi Optuna (TPE)",
                min_value=3,
                max_value=20,
                value=int(st.session_state.n_trials),
            )
            st.session_state.offline_mode = st.checkbox(
                "Mode simulasi fisis offline",
                value=bool(st.session_state.offline_mode),
                help="Gunakan sintesis iklim tropis terkalibrasi tanpa koneksi API eksternal.",
            )

            with st.expander("Parameter Faiman dan Arrhenius", expanded=False):
                pp = st.session_state.physics_params
                pp["faiman_u0"] = st.number_input(
                    "Faiman U0 (W/m²K)", min_value=5.0, max_value=80.0, value=float(pp["faiman_u0"]), step=0.5
                )
                pp["faiman_u1"] = st.number_input(
                    "Faiman U1 (W·s/m³K)", min_value=0.5, max_value=25.0, value=float(pp["faiman_u1"]), step=0.2
                )
                pp["activation_energy_ev"] = st.number_input(
                    "Energi aktivasi Ea (eV)", min_value=0.1, max_value=1.5, value=float(pp["activation_energy_ev"]), step=0.05
                )
                pp["freq_factor_a"] = st.number_input(
                    "Faktor frekuensi A (%/tahun)",
                    min_value=1.0e3,
                    max_value=1.0e11,
                    value=float(pp.get("freq_factor_a", 1.25e7)),
                    step=1.0e6,
                    format="%.2e",
                )
                pp["uv_exponent_p"] = st.number_input(
                    "Eksponen dosis UV (p)", min_value=0.1, max_value=3.0, value=float(pp["uv_exponent_p"]), step=0.1
                )
                pp["rh_exponent_q"] = st.number_input(
                    "Eksponen kelembapan RH (q)", min_value=0.0, max_value=3.0, value=float(pp["rh_exponent_q"]), step=0.1
                )
                src_opts = ["Simulasi Parameter Literatur", "Kalibrasi Eksperimen Lapangan"]
                curr_src = pp.get("calibration_source", src_opts[0])
                pp["calibration_source"] = st.selectbox(
                    "Sumber kalibrasi parameter",
                    options=src_opts,
                    index=src_opts.index(curr_src) if curr_src in src_opts else 0,
                )
                if st.button("Reset default literatur", width="stretch"):
                    st.session_state.physics_params = {
                        "faiman_u0": 25.0,
                        "faiman_u1": 6.84,
                        "activation_energy_ev": 0.45,
                        "freq_factor_a": 1.25e7,
                        "uv_exponent_p": 1.0,
                        "rh_exponent_q": 0.5,
                        "calibration_source": "Simulasi Parameter Literatur",
                    }
                    st.rerun()

            train_btn_label = (
                "Latih ulang model" if st.session_state.analysis_result else "Latih model ensemble"
            )
            if st.button(train_btn_label, type="primary", width="stretch"):
                on_trigger_training()

        elif selected_step == "prescriptive":
            st.markdown("#### Tampilan preskriptif")
            view_options = {
                "model": "Model rekayasa SHJ (3D)",
                "energy": "Proyeksi energi dan peluruhan daya",
                "xai": "Explainable AI dan kebijakan",
            }
            st.session_state.prescriptive_view = st.selectbox(
                "Panel aktif",
                options=list(view_options.keys()),
                index=list(view_options.keys()).index(st.session_state.prescriptive_view),
                format_func=lambda k: view_options[k],
            )
            if st.button("Perbarui preskripsi", width="stretch"):
                on_trigger_training()

        st.divider()
        nav_col1, nav_col2 = st.columns(2)
        with nav_col1:
            if current_idx > 0 and st.button("← Sebelumnya", width="stretch"):
                st.session_state.active_menu = step_ids[current_idx - 1]
                st.rerun()
        with nav_col2:
            if current_idx < len(step_ids) - 1 and st.button("Berikutnya →", width="stretch"):
                st.session_state.active_menu = step_ids[current_idx + 1]
                st.rerun()

    return selected_step
