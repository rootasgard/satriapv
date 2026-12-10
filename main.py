"""
SATRIA-PV: Unified Full-Python Entrypoint
Menjalankan Web UI Streamlit (default), REST API FastAPI (--server), atau analisis CLI (--cli).
"""

import argparse
from pathlib import Path
import subprocess
import sys
import threading
import uvicorn

from satria_pv.services.analysis_service import execute_full_analysis

ROOT_DIR = Path(__file__).resolve().parent
STREAMLIT_APP_PATH = ROOT_DIR / "streamlit_app.py"


def _run_api_server(port: int) -> None:
    uvicorn.run("satria_pv.api:app", host="0.0.0.0", port=port, reload=False)


def _run_cli(
    lat: float,
    lon: float,
    region: str,
    offline: bool,
    n_trials: int,
    physics_params: dict,
) -> None:
    res = execute_full_analysis(
        latitude=lat,
        longitude=lon,
        region_name=region,
        offline_mode=offline,
        n_trials=n_trials,
        physics_params=physics_params,
    )
    print("\n=======================================================")
    print("          SATRIA-PV PRESCRIPTIVE RESULT                ")
    print("=======================================================")
    print(f"Lokasi:         {res['location_info']['region_name']}")
    print(f"Koordinat:      {res['location_info']['latitude']}, {res['location_info']['longitude']}")
    print(f"Sumber Data:    {res['physics_provenance']['source_mode']}")
    print(f"Kalibrasi:      {res['physics_provenance']['bmkg_calibration_status']}")
    print(f"Avg UV-B:       {res['spatial_temporal_summary']['avg_uvb_radiation']} kJ/m²")
    print(f"Avg Tm:         {res['spatial_temporal_summary']['avg_module_temp']} °C")
    print(f"R² Ensemble:    {res['training_metrics']['r2_score']}")
    print(f"TCO Stack:      {res['prescriptive_material_recipe']['tco_structure']}")
    print(f"Ketebalan TCO:  {res['prescriptive_material_recipe']['total_tco_thickness_nm']} nm")
    print(f"ZnO Buffer:     {res['prescriptive_material_recipe']['zno_buffer_thickness_nm']} nm")
    print(f"Boron Doping:   {res['prescriptive_material_recipe']['p_emitter_boron_doping_percent']}%")
    print(f"Indium Saving:  {res['prescriptive_material_recipe']['indium_saving_percent']}%")
    print(f"Target PCE:     {res['prescriptive_material_recipe']['target_pce_percent']}%")
    print(f"Annual Yield:   {res['energy_yield_prediction']['annual_energy_yield_kwh_m2']} kWh/m²")
    print(f"Baseline Yield: {res['energy_yield_prediction']['baseline_unadapted_yield_kwh_m2']} kWh/m²")
    print(f"Saved Energy:   +{res['energy_yield_prediction']['saved_energy_via_prescription_kwh_m2']} kWh/m²")
    print(f"25-Yr Retain:   {res['power_decay_projection']['year_25_prescribed_pct']}% (vs {res['power_decay_projection']['year_25_unmitigated_pct']}%)")
    print(f"PR Score:       {res['energy_yield_prediction']['performance_ratio_pr_percent']}%")
    print(f"Thermal Loss:   {res['energy_yield_prediction']['thermal_derating_loss_percent']}%")
    print(f"Sumber Silika:  {res['dynamic_policy_recommendation']['silica_supply_source']}")
    print(f"Nilai Tambah:   {res['dynamic_policy_recommendation']['economic_value_added_multiplier']}")
    print("-------------------------------------------------------")
    print("Model Benchmark (Holdout 30%):")
    for row in res["training_metrics"]["model_comparison_table"]:
        print(f"  - {row['model']:<40} R2={row['r2_score']} | MAE={row['mae']} | RMSE={row['rmse']}")
    print("=======================================================\n")


def main() -> None:
    parser = argparse.ArgumentParser(description="SATRIA-PV Unified Full-Python Application")
    parser.add_argument("--server", "--api", action="store_true", dest="server", help="Jalankan FastAPI REST API server saja")
    parser.add_argument("--with-api", action="store_true", help="Jalankan Streamlit Web UI sekaligus FastAPI REST API di background")
    parser.add_argument("--cli", action="store_true", help="Jalankan analisis preskriptif melalui CLI")
    parser.add_argument("--port", type=int, default=8501, help="Port Streamlit UI (default: 8501) atau FastAPI jika --server")
    parser.add_argument("--api-port", type=int, default=8000, help="Port FastAPI REST API saat menggunakan --server atau --with-api")
    parser.add_argument("--lat", type=float, default=-10.1772, help="Latitude untuk mode --cli")
    parser.add_argument("--lon", type=float, default=123.6070, help="Longitude untuk mode --cli")
    parser.add_argument("--region", type=str, default="Kupang, NTT", help="Nama wilayah untuk mode --cli")
    parser.add_argument("--offline", action="store_true", help="Gunakan simulasi fisis offline untuk mode --cli")
    parser.add_argument("--trials", type=int, default=5, help="Jumlah trial Optuna untuk mode --cli")
    parser.add_argument("--u0", type=float, default=25.0, help="Faiman U0 (W/m2.K)")
    parser.add_argument("--u1", type=float, default=6.84, help="Faiman U1 (W.s/m3.K)")
    parser.add_argument("--ea", type=float, default=0.45, help="Arrhenius activation energy Ea (eV)")
    parser.add_argument("--uv-p", type=float, default=1.0, help="Arrhenius UV exponent p")
    parser.add_argument("--rh-q", type=float, default=0.5, help="Arrhenius RH exponent q")
    args = parser.parse_args()

    if args.server:
        api_port = args.port if "--port" in sys.argv else args.api_port
        print(f"[SATRIA-PV] Memulai FastAPI REST API pada http://localhost:{api_port} ...")
        _run_api_server(api_port)
        return

    if args.cli:
        physics_params = {
            "faiman_u0": args.u0,
            "faiman_u1": args.u1,
            "activation_energy_ev": args.ea,
            "uv_exponent_p": args.uv_p,
            "rh_exponent_q": args.rh_q,
        }
        _run_cli(args.lat, args.lon, args.region, args.offline, args.trials, physics_params)
        return

    if args.with_api:
        print(f"[SATRIA-PV] Menyalakan FastAPI REST API di background pada port {args.api_port}...")
        api_thread = threading.Thread(target=_run_api_server, args=(args.api_port,), daemon=True)
        api_thread.start()

    print(f"[SATRIA-PV] Memulai Streamlit Web UI pada http://localhost:{args.port} ...")
    cmd = [
        sys.executable,
        "-m",
        "streamlit",
        "run",
        str(STREAMLIT_APP_PATH),
        "--server.port",
        str(args.port),
    ]
    raise SystemExit(subprocess.call(cmd, cwd=str(ROOT_DIR)))


if __name__ == "__main__":
    main()
