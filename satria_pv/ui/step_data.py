"""Step 2: Multi-source spatial telemetry fetcher (Open-Meteo, NASA POWER, BMKG)."""

from datetime import date
import pandas as pd
import streamlit as st

from satria_pv.services.analysis_service import (
    fetch_location_telemetry,
    get_bmkg_locations,
)


def _fetch_open_meteo() -> None:
    st.session_state.open_meteo_error = None
    try:
        st.session_state.open_meteo_data = fetch_location_telemetry(
            latitude=st.session_state.selected_lat,
            longitude=st.session_state.selected_lon,
            source="open-meteo",
            temporal_resolution=st.session_state.open_meteo_temporal,
            start_date=str(st.session_state.open_meteo_start),
            end_date=str(st.session_state.open_meteo_end),
            parameters=st.session_state.selected_params,
        )
    except Exception as exc:
        st.session_state.open_meteo_error = str(exc)


def _fetch_nasa_power() -> None:
    st.session_state.nasa_error = None
    try:
        st.session_state.nasa_data = fetch_location_telemetry(
            latitude=st.session_state.selected_lat,
            longitude=st.session_state.selected_lon,
            source="nasa-power",
            temporal_resolution=st.session_state.nasa_temporal,
            start_date=str(st.session_state.nasa_start),
            end_date=str(st.session_state.nasa_end),
            parameters=st.session_state.selected_params,
        )
    except Exception as exc:
        st.session_state.nasa_error = str(exc)


def _fetch_bmkg() -> None:
    st.session_state.bmkg_error = None
    adm4 = st.session_state.get("bmkg_adm4", "")
    if not adm4:
        st.session_state.bmkg_error = "Pilih desa/kelurahan (kode ADM4) terlebih dahulu sebelum mengambil prakiraan BMKG."
        return
    try:
        bmkg_params = [p for p in st.session_state.selected_params if p in ("Ta", "RH", "wind_speed")]
        if not bmkg_params:
            bmkg_params = ["Ta", "RH", "wind_speed"]
        st.session_state.bmkg_data = fetch_location_telemetry(
            latitude=st.session_state.selected_lat,
            longitude=st.session_state.selected_lon,
            source="bmkg",
            temporal_resolution="three-hourly",
            start_date=str(st.session_state.open_meteo_start),
            end_date=str(st.session_state.open_meteo_end),
            parameters=bmkg_params,
            bmkg_adm4=adm4,
        )
    except Exception as exc:
        st.session_state.bmkg_error = str(exc)


def _render_source_table(data: dict, filename_prefix: str) -> None:
    rows = data.get("rows", [])
    if not rows:
        st.warning("Sumber data tidak mengembalikan baris pada rentang tanggal yang dipilih. Ubah rentang tanggal lalu ambil ulang.")
        return

    df = pd.DataFrame(rows)
    st.caption(
        f"Sumber: {data.get('source')} · Resolusi: {data.get('temporal_resolution')} · {len(df)} baris"
    )
    if data.get("note"):
        st.info(data["note"])

    csv_bytes = df.to_csv(index=False).encode("utf-8")
    dl_col, filter_col = st.columns([1, 2])
    with dl_col:
        st.download_button(
            label="Ekspor CSV",
            data=csv_bytes,
            file_name=f"{filename_prefix}_data.csv",
            mime="text/csv",
            key=f"dl_csv_{filename_prefix}",
            width="stretch",
        )
    with filter_col:
        query = st.text_input(
            "Filter baris",
            placeholder="Cari tanggal atau nilai...",
            key=f"filter_{filename_prefix}",
            label_visibility="collapsed",
        )

    if query.strip():
        mask = df.astype(str).apply(lambda col: col.str.contains(query, case=False, na=False)).any(axis=1)
        df = df[mask]

    st.dataframe(df, width="stretch", height=280)


def render_data_step() -> None:
    """Render Step 2: Independent fetchers and tables for Open-Meteo, NASA POWER, and BMKG."""
    st.markdown(f"## Dataset spasial multi-sumber: {st.session_state.selected_name}")
    st.caption(
        f"Parameter aktif dari sidebar: {', '.join(st.session_state.selected_params)}"
    )

    if st.button("Ambil semua data (Open-Meteo, NASA POWER, dan BMKG)", type="primary"):
        with st.spinner("Mengambil data telemetri dari seluruh sumber..."):
            _fetch_open_meteo()
            _fetch_nasa_power()
            if st.session_state.get("bmkg_adm4"):
                _fetch_bmkg()
        st.rerun()

    tab_om, tab_nasa, tab_bmkg = st.tabs(
        ["Open-Meteo ERA5", "NASA POWER", "BMKG Data Terbuka"]
    )

    with tab_om:
        c1, c2, c3, c4 = st.columns([2, 2, 2, 1.5])
        with c1:
            st.session_state.open_meteo_start = st.date_input(
                "Tanggal mulai",
                value=st.session_state.open_meteo_start,
                max_value=date.today(),
                key="om_start_input",
            )
        with c2:
            st.session_state.open_meteo_end = st.date_input(
                "Tanggal akhir",
                value=st.session_state.open_meteo_end,
                max_value=date.today(),
                key="om_end_input",
            )
        with c3:
            res_opts = ["hourly", "daily", "weekly", "monthly", "yearly"]
            st.session_state.open_meteo_temporal = st.selectbox(
                "Resolusi temporal",
                options=res_opts,
                index=res_opts.index(st.session_state.open_meteo_temporal),
                key="om_temp_select",
            )
        with c4:
            st.write("")
            st.write("")
            if st.button("Ambil Open-Meteo", key="btn_fetch_om", width="stretch"):
                if st.session_state.open_meteo_start > st.session_state.open_meteo_end:
                    st.session_state.open_meteo_error = "Tanggal mulai harus lebih awal atau sama dengan tanggal akhir."
                else:
                    with st.spinner("Mengambil data Open-Meteo..."):
                        _fetch_open_meteo()

        if st.session_state.open_meteo_error:
            st.error(st.session_state.open_meteo_error)
        elif st.session_state.open_meteo_data:
            _render_source_table(st.session_state.open_meteo_data, "open_meteo")

    with tab_nasa:
        c1, c2, c3, c4 = st.columns([2, 2, 2, 1.5])
        with c1:
            st.session_state.nasa_start = st.date_input(
                "Tanggal mulai",
                value=st.session_state.nasa_start,
                max_value=date.today(),
                key="nasa_start_input",
            )
        with c2:
            st.session_state.nasa_end = st.date_input(
                "Tanggal akhir",
                value=st.session_state.nasa_end,
                max_value=date.today(),
                key="nasa_end_input",
            )
        with c3:
            res_opts = ["hourly", "daily", "weekly", "monthly", "yearly"]
            st.session_state.nasa_temporal = st.selectbox(
                "Resolusi temporal",
                options=res_opts,
                index=res_opts.index(st.session_state.nasa_temporal),
                key="nasa_temp_select",
            )
        with c4:
            st.write("")
            st.write("")
            if st.button("Ambil NASA POWER", key="btn_fetch_nasa", width="stretch"):
                if st.session_state.nasa_start > st.session_state.nasa_end:
                    st.session_state.nasa_error = "Tanggal mulai harus lebih awal atau sama dengan tanggal akhir."
                else:
                    with st.spinner("Mengambil data NASA POWER..."):
                        _fetch_nasa_power()

        if st.session_state.nasa_error:
            st.error(st.session_state.nasa_error)
        elif st.session_state.nasa_data:
            _render_source_table(st.session_state.nasa_data, "nasa_power")

    with tab_bmkg:
        st.caption(
            "BMKG menyediakan prakiraan cuaca 3-jam untuk 3 hari ke depan di tingkat desa/kelurahan (ADM4)."
        )
        loc_col1, loc_col2 = st.columns([1, 3])
        with loc_col1:
            if st.button("Cari desa/kecamatan terdekat", width="stretch"):
                with st.spinner("Memuat indeks ADM4 BMKG..."):
                    try:
                        loc_payload = get_bmkg_locations(
                            st.session_state.selected_lat, st.session_state.selected_lon
                        )
                        st.session_state.bmkg_districts = loc_payload.get("districts", [])
                        if st.session_state.bmkg_districts:
                            first_d = st.session_state.bmkg_districts[0]
                            st.session_state.bmkg_district_key = first_d["key"]
                            if first_d.get("villages"):
                                st.session_state.bmkg_adm4 = first_d["villages"][0]["adm4"]
                    except Exception as exc:
                        st.session_state.bmkg_error = str(exc)

        districts = st.session_state.get("bmkg_districts", [])
        with loc_col2:
            if districts:
                d_col, v_col, btn_col = st.columns([2, 2, 1.3])
                with d_col:
                    district_keys = [d["key"] for d in districts]
                    curr_d_idx = (
                        district_keys.index(st.session_state.bmkg_district_key)
                        if st.session_state.bmkg_district_key in district_keys
                        else 0
                    )
                    chosen_d_key = st.selectbox(
                        "Kecamatan",
                        options=district_keys,
                        index=curr_d_idx,
                        format_func=lambda k: next(
                            f"{d['name']} ({d['city']})" for d in districts if d["key"] == k
                        ),
                    )
                    st.session_state.bmkg_district_key = chosen_d_key
                with v_col:
                    active_d = next(d for d in districts if d["key"] == chosen_d_key)
                    villages = active_d.get("villages", [])
                    adm4_codes = [v["adm4"] for v in villages]
                    if adm4_codes:
                        curr_v_idx = (
                            adm4_codes.index(st.session_state.bmkg_adm4)
                            if st.session_state.bmkg_adm4 in adm4_codes
                            else 0
                        )
                        chosen_adm4 = st.selectbox(
                            "Desa / kelurahan (ADM4)",
                            options=adm4_codes,
                            index=curr_v_idx,
                            format_func=lambda code: next(
                                f"{v['name']} ({v['distance_km']} km)"
                                for v in villages
                                if v["adm4"] == code
                            ),
                        )
                        st.session_state.bmkg_adm4 = chosen_adm4
                with btn_col:
                    st.write("")
                    st.write("")
                    if st.button("Ambil BMKG", key="btn_fetch_bmkg", width="stretch"):
                        with st.spinner("Mengambil prakiraan BMKG..."):
                            _fetch_bmkg()
            else:
                manual_adm4 = st.text_input(
                    "Kode ADM4",
                    value=st.session_state.get("bmkg_adm4", "53.71.01.1001"),
                    help="Contoh: 53.71.01.1001 (Kupang), 31.71.03.1001 (Jakarta Pusat)",
                )
                st.session_state.bmkg_adm4 = manual_adm4
                if st.button("Ambil prakiraan BMKG", key="btn_fetch_bmkg_manual"):
                    with st.spinner("Mengambil prakiraan BMKG..."):
                        _fetch_bmkg()

        if st.session_state.bmkg_error:
            st.error(st.session_state.bmkg_error)
        elif st.session_state.bmkg_data:
            _render_source_table(st.session_state.bmkg_data, "bmkg")
