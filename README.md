# SATRIA-PV (Full-Python Unified Architecture)

**Site-Adaptive Tropical Resilient Intelligent Architecture for Photovoltaics**

Sistem Pendukung Keputusan Berbasis AI (**100% Full Python**) untuk pemodelan degradasi sel surya *Silicon Heterojunction* (SHJ), analisis termofisika Faiman & kinetika Arrhenius, proyeksi energi listrik terbarukan, transparansi XAI (SHAP & LIME), serta analisis kebijakan hilirisasi silika nasional di Indonesia (**Kepmen ESDM No. 296K/2023 & RPJMN 2025–2029**).

---

## Struktur Folder Terpadu (Tanpa Split Backend/Frontend)

```text
satria-pv/
├── main.py                      # Entrypoint tunggal: Web UI Streamlit, REST API FastAPI, & CLI
├── streamlit_app.py             # Entrypoint root untuk Streamlit Community Cloud & VPS
├── requirements.txt             # Seluruh dependensi Python (ML, UI, API, Testing)
├── pyproject.toml               # Konfigurasi paket Python & pytest
├── Dockerfile & docker-compose.yml # Deployment siap produksi untuk VPS
├── assets/                      # Logo & ikon aplikasi
├── .streamlit/config.toml       # Konfigurasi tema Pythonic & server Streamlit
├── satria_pv/
│   ├── api.py                   # REST API FastAPI (/api, /api/sites, /api/bmkg/locations, /api/analyze, /api/data)
│   ├── services/                # Core engines & shared orchestration layer
│   │   ├── analysis_service.py  # Pipeline analisis end-to-end & pengambil telemetri multi-sumber
│   │   ├── api_fetcher.py       # Open-Meteo ERA5, NASA POWER, BMKG Open Data, Nominatim geocoding
│   │   ├── bmkg_locations.py    # Pencarian ADM4 desa/kelurahan BMKG via SQLite R-tree
│   │   ├── physics_engine.py    # Temperatur modul Faiman, kinetika Arrhenius, Energy Yield kWh/m² & kWh/kWp
│   │   ├── ml_engine.py         # Two-Stage Calibrated Ensemble (XGBoost + LightGBM + Optuna)
│   │   ├── xai_engine.py        # SHAP TreeExplainer & LIME boundary rules
│   │   └── policy_engine.py     # Generator rekomendasi hilirisasi silika regional
│   └── ui/                      # Dashboard Web UI Streamlit 5 langkah (100% Python)
│       ├── app.py
│       ├── styles.py
│       ├── sidebar.py
│       ├── step_location.py     # Step 1: Peta interaktif Folium + preset sentra silika + pencarian Nominatim
│       ├── step_data.py         # Step 2: Pengambil data NASA POWER, Open-Meteo, BMKG + ekspor CSV
│       ├── step_charts.py       # Step 3: Grafik telemetri terarah tipe data (Plotly Dual-Axis Area/Line)
│       ├── step_training.py     # Step 4: Pelatihan ML Ensemble, Model Faiman & Arrhenius + Tabel Perhitungan & Diagnostik
│       └── step_prescriptive.py # Step 5: Visualizer 3D SHJ Plotly Mesh3d, Energy Yield, XAI & Policy JSON
├── notebooks/                   # Jupyter Notebooks eksplorasi, training Optuna, & XAI
└── tests/                       # Suite pengujian otomatis pytest
```

---

## Instalasi Dependensi

```bash
pip install -r requirements.txt
```

---

## Menjalankan Aplikasi Secara Lokal

py -3.14 main.py --with-api

### 1. Web UI Streamlit (Default)
```bash
python main.py
# atau langsung:
streamlit run streamlit_app.py
```
Akses dashboard interaktif pada `http://localhost:8501`.

Atau jalankan Web UI sekaligus REST API FastAPI secara bersamaan:
```bash
python main.py --with-api
```

### 2. REST API FastAPI Saja
```bash
python main.py --server --port 8000
```
Dokumentasi OpenAPI/Swagger tersedia di `http://localhost:8000/docs`.

### 3. Analisis Preskriptif via CLI
```bash
python main.py --cli --lat -10.1772 --lon 123.6070 --region "Kupang, NTT" --offline
```

---

## Panduan Deployment

### A. Streamlit Community Cloud
1. Hubungkan repositori GitHub ini di [share.streamlit.io](https://share.streamlit.io).
2. Pilih branch `main` dan **Main file path**: `streamlit_app.py`.
3. Streamlit Cloud akan otomatis memasang dependensi dari `requirements.txt` dan membaca `.streamlit/config.toml`.

### B. Deployment ke VPS (Docker Compose — Direkomendasikan)
```bash
docker compose up -d --build
```
Container menjalankan Web UI Streamlit (`:8501`) dan FastAPI REST API (`:8000`) sekaligus dengan volume persisten untuk database lokasi BMKG.

### C. Deployment ke VPS (Native Python + Systemd)
```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python main.py --with-api --port 8501 --api-port 8000
```

---

## Pengujian Otomatis

```bash
pytest -v
```
