"""Coordinate lookup for BMKG ADM4 village forecast locations."""

import math
import os
import tempfile
import threading
from pathlib import Path
from typing import Any

import requests
import sqlite3


_DB_URL = os.getenv(
    "SATRIAPV_BMKG_LOCATION_DB_URL",
    "https://github.com/rafiyq/wilayah/releases/download/v0.6.2/locations.db",
)
_DB_PATH = Path(
    os.getenv(
        "SATRIAPV_BMKG_LOCATION_DB",
        str(Path(tempfile.gettempdir()) / "satria-pv" / "bmkg-locations.db"),
    )
)
_DOWNLOAD_LOCK = threading.Lock()


def _database_path() -> Path:
    if _DB_PATH.is_file():
        return _DB_PATH

    with _DOWNLOAD_LOCK:
        if _DB_PATH.is_file():
            return _DB_PATH
        _DB_PATH.parent.mkdir(parents=True, exist_ok=True)
        partial_path = _DB_PATH.with_suffix(".download")
        try:
            with requests.get(_DB_URL, stream=True, timeout=(10, 90)) as response:
                response.raise_for_status()
                with partial_path.open("wb") as database_file:
                    for chunk in response.iter_content(chunk_size=1024 * 1024):
                        if chunk:
                            database_file.write(chunk)
            partial_path.replace(_DB_PATH)
        finally:
            partial_path.unlink(missing_ok=True)
    return _DB_PATH


def _distance_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    earth_radius_km = 6371.0088
    lat1_rad, lat2_rad = math.radians(lat1), math.radians(lat2)
    delta_lat = math.radians(lat2 - lat1)
    delta_lon = math.radians(lon2 - lon1)
    haversine = (
        math.sin(delta_lat / 2) ** 2
        + math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(delta_lon / 2) ** 2
    )
    return 2 * earth_radius_km * math.asin(math.sqrt(min(1.0, haversine)))


def find_nearby_bmkg_locations(latitude: float, longitude: float) -> dict[str, Any]:
    """Return nearest ADM4 villages grouped by the surrounding kecamatan."""
    path = _database_path()
    ranges = (0.02, 0.05, 0.1, 0.25, 0.5, 1.0)
    candidates: list[tuple[float, tuple[Any, ...]]] = []

    with sqlite3.connect(f"file:{path.as_posix()}?mode=ro", uri=True) as connection:
        connection.row_factory = sqlite3.Row
        for delta in ranges:
            rows = connection.execute(
                """
                SELECT l.kode, l.nama, l.kecamatan, l.kota, l.provinsi, l.lat, l.lon
                FROM locations AS l
                JOIN geo_rtree AS r ON l.id = r.id
                WHERE r.min_lon <= ? AND r.max_lon >= ?
                  AND r.min_lat <= ? AND r.max_lat >= ?
                """,
                (longitude + delta, longitude - delta, latitude + delta, latitude - delta),
            ).fetchall()
            candidates = [
                (_distance_km(latitude, longitude, row[5], row[6]), row)
                for row in rows
            ]
            if len(candidates) >= 20:
                break

    candidates.sort(key=lambda candidate: candidate[0])
    if not candidates:
        raise LookupError("Tidak ditemukan desa/kelurahan BMKG di sekitar koordinat ini.")

    districts: dict[str, dict[str, Any]] = {}
    for distance, row in candidates[:100]:
        adm4 = str(row[0])
        district_code = ".".join(adm4.split(".")[:3])
        district_key = f"{district_code}:{row[3]}"
        district = districts.setdefault(
            district_key,
            {
                "key": district_key,
                "code": district_code,
                "name": row[2],
                "city": row[3],
                "province": row[4],
                "villages": [],
            },
        )
        if len(district["villages"]) < 20:
            district["villages"].append(
                {
                    "adm4": adm4,
                    "name": row[1],
                    "distance_km": round(distance, 2),
                }
            )

    return {
        "latitude": latitude,
        "longitude": longitude,
        "match_method": "nearest-village-centroid",
        "districts": list(districts.values()),
    }
