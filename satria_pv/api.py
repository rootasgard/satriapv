"""
SATRIA-PV: FastAPI REST API Module
Mengekspos endpoint /api/* menggunakan shared service layer satria_pv.services.
"""

from typing import Any, Dict, List, Literal, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from satria_pv.services.analysis_service import (
    ServiceValidationError,
    UpstreamSourceError,
    execute_full_analysis,
    fetch_location_telemetry,
    get_bmkg_locations,
    get_preset_sites,
    get_system_info,
)

app = FastAPI(
    title="SATRIA-PV API",
    description="Sistem Pendukung Keputusan Berbasis AI untuk Rekayasa Material Sel Surya SHJ dan Hilirisasi Silika Nasional",
    version="2.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PhysicsParamsPayload(BaseModel):
    faiman_u0: float = Field(default=25.0, ge=5.0, le=80.0)
    faiman_u1: float = Field(default=6.84, ge=0.5, le=25.0)
    activation_energy_ev: float = Field(default=0.45, ge=0.1, le=1.5)
    freq_factor_a: float = Field(default=1.25e-3, gt=0.0)
    uv_exponent_p: float = Field(default=1.0, ge=0.1, le=3.0)
    rh_exponent_q: float = Field(default=0.5, ge=0.0, le=3.0)
    calibration_source: str = Field(default="Simulasi Parameter Literatur")


class AnalyzeRequest(BaseModel):
    latitude: Optional[float] = Field(default=-10.1772, description="Latitude lokasi")
    longitude: Optional[float] = Field(default=123.6070, description="Longitude lokasi")
    region_name: Optional[str] = Field(default=None, description="Nama wilayah (opsional)")
    site_name: Optional[str] = Field(default=None, description="Nama stasiun/titik (opsional)")
    start_date: Optional[str] = Field(default="2023-01-01", description="Tanggal awal analisis")
    end_date: Optional[str] = Field(default="2023-12-31", description="Tanggal akhir analisis")
    offline_mode: Optional[bool] = Field(default=False, description="Paksa mode simulasi fisis offline")
    source: Literal["open-meteo", "nasa-power", "bmkg"] = "open-meteo"
    n_trials: Optional[int] = Field(default=5, description="Jumlah trial optimasi Optuna")
    physics_params: Optional[PhysicsParamsPayload] = None
    bmkg_rows: Optional[List[Dict[str, Any]]] = None
    bmkg_adm4: Optional[str] = None


class DataRequest(BaseModel):
    latitude: float
    longitude: float
    source: Literal["open-meteo", "nasa-power", "bmkg"] = "open-meteo"
    temporal_resolution: Literal[
        "hourly", "three-hourly", "daily", "weekly", "monthly", "yearly"
    ] = "daily"
    start_date: str
    end_date: str
    parameters: List[str] = Field(default_factory=lambda: ["GHI", "Ta", "RH"])
    bmkg_adm4: Optional[str] = None


@app.get("/")
@app.get("/api")
def root():
    return get_system_info()


@app.get("/sites")
@app.get("/api/sites")
def get_sites():
    """Mengembalikan daftar preset stasiun meteorologi dan potensi surya Indonesia."""
    return get_preset_sites()


@app.get("/api/bmkg/locations")
def get_nearby_bmkg_locations(latitude: float, longitude: float):
    """Resolve nearby BMKG ADM4 villages and group them by kecamatan."""
    try:
        return get_bmkg_locations(latitude, longitude)
    except ServiceValidationError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except UpstreamSourceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@app.post("/api/analyze")
@app.post("/analyze")
def run_analysis(req: AnalyzeRequest):
    """Eksekusi analisis preskriptif SHJ end-to-end."""
    try:
        return execute_full_analysis(
            latitude=req.latitude,
            longitude=req.longitude,
            region_name=req.region_name,
            site_name=req.site_name,
            start_date=req.start_date or "2023-01-01",
            end_date=req.end_date or "2023-12-31",
            offline_mode=bool(req.offline_mode),
            source=req.source,
            n_trials=req.n_trials or 5,
            physics_params=req.physics_params.model_dump() if req.physics_params else None,
            bmkg_rows=req.bmkg_rows,
            bmkg_adm4=req.bmkg_adm4,
        )
    except ServiceValidationError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except UpstreamSourceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@app.post("/api/data")
def get_location_data(req: DataRequest):
    """Fetch and aggregate selected source data at the requested coordinate."""
    try:
        return fetch_location_telemetry(
            latitude=req.latitude,
            longitude=req.longitude,
            source=req.source,
            temporal_resolution=req.temporal_resolution,
            start_date=req.start_date,
            end_date=req.end_date,
            parameters=req.parameters,
            bmkg_adm4=req.bmkg_adm4,
        )
    except ServiceValidationError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except UpstreamSourceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
