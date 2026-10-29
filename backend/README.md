# SATRIA-PV Backend

Backend server berbasis FastAPI dan mesin Machine Learning preskriptif untuk pemodelan degradasi sel surya Silicon Heterojunction (SHJ) serta analisis kebijakan hilirisasi silika nasional di Indonesia.

## Arsitektur Modul (`backend/app/`)

* `main.py`: REST API FastAPI dan entrypoint CLI sistem.
* `api_fetcher.py`: Intersepsi data iklim spasial-temporal multi-sumber (Open-Meteo REST API, NASA POWER Climatology, dan BMKG AWS).
* `physics_engine.py`: Perhitungan temperatur operasional modul Faiman ($T_m$) dan pemodelan laju kinetika fototermal Arrhenius ($k$).
* `ml_engine.py`: Pelatihan model on-demand dengan pembagian kronologis (70/30 split) berbasis XGBoost/LightGBM yang teroptimasi Optuna, serta formulasi preskripsi arsitektur material SHJ.
* `xai_engine.py`: Ekstraksi transparansi keputusan model menggunakan SHAP (TreeExplainer) dan LIME untuk verifikasi termodinamika.
* `policy_engine.py`: Generator rekomendasi kebijakan hilirisasi berbasis cadangan silika regional (Kepmen ESDM No. 296K/2023 dan Prioritas Nasional RPJMN 2025-2029).

## Instalasi Dependensi

```bash
cd backend
pip install -r requirements.txt
```

## Menjalankan Server FastAPI

```bash
# Menjalankan server REST API pada port 8000
python -m app.main --server --port 8000
```

Dokumentasi interaktif OpenAPI/Swagger dapat diakses di:
`http://localhost:8000/docs`

## Menjalankan Analisis via CLI

```bash
python -m app.main --lat -10.1772 --lon 123.6070 --region "Kupang, NTT"
```

