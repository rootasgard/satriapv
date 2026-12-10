"""Step 1: Interactive geospatial location picker with Folium, silica hubs, and Nominatim search."""

import folium
import streamlit as st
from streamlit_folium import st_folium

from satria_pv.services.api_fetcher import INDONESIAN_REGIONS, search_indonesian_places


def _set_coordinate(lat: float, lon: float, name: str) -> None:
    st.session_state.selected_lat = round(float(lat), 4)
    st.session_state.selected_lon = round(float(lon), 4)
    st.session_state.selected_name = name
    st.session_state.analysis_result = None
    st.session_state.bmkg_districts = []
    st.session_state.bmkg_adm4 = ""


def render_location_step() -> None:
    """Render Step 1: Geospatial coordinate picker and Indonesian silica hubs."""
    st.subheader("🧭 Pilih Titik Lokasi Geospasial")
    st.caption(
        "Klik langsung pada peta, cari nama kota/wilayah Indonesia, atau pilih preset sentra silika nasional."
    )

    # Preset site buttons
    preset_cols = st.columns(5)
    preset_items = list(INDONESIAN_REGIONS.items())[:5]
    for col, (key, meta) in zip(preset_cols, preset_items):
        with col:
            if st.button(f"📌 {key}", key=f"preset_{key}", use_container_width=True):
                _set_coordinate(meta["latitude"], meta["longitude"], meta["region_name"])
                st.rerun()

    with st.expander("Lihat Semua Stasiun Preset Indonesia", expanded=False):
        all_cols = st.columns(3)
        for idx, (key, meta) in enumerate(INDONESIAN_REGIONS.items()):
            with all_cols[idx % 3]:
                if st.button(
                    f"{key} — {meta['silica_region'][:28]}...",
                    key=f"preset_all_{key}",
                    use_container_width=True,
                ):
                    _set_coordinate(meta["latitude"], meta["longitude"], meta["region_name"])
                    st.rerun()

    # Nominatim search + Basemap toggle
    search_col, layer_col = st.columns([3, 1])
    with search_col:
        with st.form("nominatim_search_form", clear_on_submit=False):
            q_col, btn_col = st.columns([4, 1])
            with q_col:
                query = st.text_input(
                    "Cari Wilayah Indonesia (OpenStreetMap Nominatim)",
                    placeholder="Contoh: Tuban, Kupang, Banyuwangi, IKN...",
                    label_visibility="collapsed",
                )
            with btn_col:
                submitted = st.form_submit_button("🔍 Cari", use_container_width=True)
            if submitted and query.strip():
                try:
                    st.session_state.place_search_results = search_indonesian_places(query)
                    if not st.session_state.place_search_results:
                        st.warning("Lokasi di Indonesia tidak ditemukan.")
                except Exception as exc:
                    st.error(f"Pencarian lokasi gagal: {exc}")

    with layer_col:
        basemap = st.radio(
            "Lapisan Peta",
            options=["Standard", "Satellite"],
            horizontal=True,
            key="map_basemap",
        )

    if st.session_state.get("place_search_results"):
        st.caption("Hasil pencarian lokasi:")
        res_cols = st.columns(min(3, len(st.session_state.place_search_results)))
        for idx, item in enumerate(st.session_state.place_search_results[:3]):
            with res_cols[idx]:
                short_name = item["display_name"].split(",")[0]
                if st.button(
                    f"📍 {short_name}",
                    key=f"search_res_{idx}",
                    help=item["display_name"],
                    use_container_width=True,
                ):
                    _set_coordinate(float(item["lat"]), float(item["lon"]), item["display_name"])
                    st.rerun()

    # Build Folium Map
    lat = float(st.session_state.selected_lat)
    lon = float(st.session_state.selected_lon)

    if basemap == "Satellite":
        tiles = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        attr = "Esri, Maxar, Earthstar Geographics"
    else:
        tiles = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"
        attr = "Esri, HERE, Garmin, OpenStreetMap contributors"

    fmap = folium.Map(location=[lat, lon], zoom_start=5, tiles=tiles, attr=attr)

    # Preset markers
    for key, meta in INDONESIAN_REGIONS.items():
        folium.CircleMarker(
            location=[meta["latitude"], meta["longitude"]],
            radius=6,
            color="#10b981",
            fill=True,
            fill_color="#10b981",
            fill_opacity=0.75,
            popup=f"<b>{meta['region_name']}</b><br/>{meta['silica_region']}<br/><i>{meta['climate_profile']}</i>",
            tooltip=f"{key} ({meta['climate_profile']})",
        ).add_to(fmap)

    # Optional GHI Heatmap Circle from active dataset
    active_ds = st.session_state.open_meteo_data or st.session_state.nasa_data
    if active_ds and active_ds.get("rows"):
        ghi_vals = [r["GHI"] for r in active_ds["rows"] if isinstance(r.get("GHI"), (int, float))]
        if ghi_vals:
            avg_ghi = sum(ghi_vals) / len(ghi_vals)
            folium.Circle(
                location=[lat, lon],
                radius=60000,
                color="#f59e0b",
                fill=True,
                fill_color="#f59e0b",
                fill_opacity=0.2,
                tooltip=f"Rata-rata GHI: {avg_ghi:.1f} W/m²",
            ).add_to(fmap)

    # Active location marker
    folium.Marker(
        location=[lat, lon],
        popup=f"<b>{st.session_state.selected_name}</b><br/>Lat: {lat:.4f}°, Lon: {lon:.4f}°",
        tooltip=f"Titik Aktif: {st.session_state.selected_name}",
        icon=folium.Icon(color="orange", icon="sun", prefix="fa"),
    ).add_to(fmap)

    map_state = st_folium(
        fmap,
        height=460,
        width=None,
        returned_objects=["last_clicked"],
        key="satria_location_map",
    )

    if map_state and map_state.get("last_clicked"):
        clicked_lat = map_state["last_clicked"]["lat"]
        clicked_lon = map_state["last_clicked"]["lng"]
        if abs(clicked_lat - lat) > 1e-4 or abs(clicked_lon - lon) > 1e-4:
            _set_coordinate(
                clicked_lat,
                clicked_lon,
                f"Titik {clicked_lat:.4f}, {clicked_lon:.4f}",
            )
            st.rerun()

    info_col1, info_col2 = st.columns([2, 1])
    with info_col1:
        st.info(f"**Lokasi aktif:** {st.session_state.selected_name}")
    with info_col2:
        st.caption("Resolusi Grid NASA POWER / ERA5: ~0.5° × 0.5°")
