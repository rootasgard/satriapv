# 🌞 SATRIA-PV
### Site-Adaptive Tropical Resilient Intelligent Architecture for Photovoltaics

Sistem Pendukung Keputusan Berbasis AI (*AI-Driven Decision Support System*) untuk preskripsi rekayasa material sel surya *Silicon Heterojunction* (SHJ) dan perumusan kebijakan hilirisasi silika nasional di Indonesia.

---

## 🏛️ Landasan Kebijakan & Regulasi
* **Keputusan Menteri ESDM No. 296.K/MB.01/MEM/B/2023**: Penetapan komoditas mineral non-logam kritis strategis nasional (Pasir Kuarsa / Silika: 2,1 Miliar Ton Sumber Daya, 332 Juta Ton Cadangan Terbukti).
* **Prioritas Nasional 5 RPJMN 2025-2029**: Kemandirian rantai pasok energi bersih dan percepatan transisi energi terbarukan nasional.

---

## 📐 Arsitektur Sistem Terintegrasi

```
                                      [ Pengguna / Pembuat Kebijakan ]
                                                     │
                                       (Klik Koordinat Peta Indonesia)
                                                     ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ FRONTEND: Next.js 16 (App Router), TypeScript, Tailwind CSS, Leaflet, Three.js, Recharts│
├────────────────────────────────────────────────────────────────────────────────────────┤
│ • MapPicker: Peta Geospasial Interaktif Stasiun Iklim Indonesia                        │
│ • WeatherCharts: Deret Waktu Spasial-Temporal (GHI, UV-B, Ta, Tm, RH)                  │
│ • LiveTraining: Kurva Penurunan Loss Function & Metrik Evaluasi Model                  │
│ • Solar3DView: Visualizer 3D Prosedural WebGL Tumpukan Lapisan SHJ (TCO/ZnO Buffer)    │
│ • XaiDashboard: Display Transparansi Fisis SHAP & LIME                                 │
│ • PolicyPanel: Rekomendasi Kebijakan Hilirisasi Dinamis (Multiplier Nilai Tambah 25x)  │
└────────────────────────────────────────────┬───────────────────────────────────────────┘
                                             │ REST API (POST /api/analyze)
                                             ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ BACKEND: Python 3.11+, FastAPI Server (Uvicorn)                                        │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. api_fetcher.py    : Intersepsi Open-Meteo REST API, NASA POWER, & BMKG AWS          │
│ 2. physics_engine.py: Model Faiman Tm = Ta + G/(U0+U1*v) & Kinetika Arrhenius UVID k   │
│ 3. ml_engine.py      : On-Demand Training Chronological Split 70/30 (XGBoost/Optuna)   │
│ 4. xai_engine.py     : Ekstraksi Atribusi Fitur SHAP & LIME                            │
│ 5. policy_engine.py  : Pemetaan Cadangan Silika Regional (Tuban 175,9 Mt, Kaltim, NTT) │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 📂 Struktur Repositori (Mono-Repo)

```
satria-pv/
├── backend/
│   ├── notebooks/
│   │   ├── 01_data_api_exploration.ipynb   # Eksplorasi API Cuaca Spasial-Temporal
│   │   ├── 02_model_training_optuna.ipynb  # Pelatihan XGBoost & Optimasi Optuna
│   │   └── 03_xai_shap_lime.ipynb          # Atribusi Fitur SHAP & LIME
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                         # Entrypoint FastAPI Server & CLI
│   │   ├── api_fetcher.py                  # Intersepsi REST API Iklim
│   │   ├── physics_engine.py               # Model Faiman & Kinetika Arrhenius
│   │   ├── ml_engine.py                    # On-Demand Training & Preskripsi Material
│   │   ├── xai_engine.py                   # Transparansi Keputusan SHAP & LIME
│   │   └── policy_engine.py                # Pemeta Kebijakan Hilirisasi Silika
│   ├── requirements.txt
│   └── README.md
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   ├── globals.css
│   │   │   └── page.tsx                    # Main Dashboard Interaktif
│   │   ├── components/
│   │   │   ├── MapPicker.tsx               # Peta Interaktif Leaflet.js
│   │   │   ├── WeatherCharts.tsx           # Grafik Deret Waktu Recharts
│   │   │   ├── LiveTraining.tsx            # Live Progress & Kurva Loss
│   │   │   ├── Solar3DView.tsx             # Visualizer 3D Prosedural Three.js
│   │   │   ├── XaiDashboard.tsx            # Display SHAP & LIME
│   │   │   └── PolicyPanel.tsx             # Panel Rekomendasi Kebijakan
│   │   ├── services/
│   │   │   └── api.ts                      # Client Penarik Backend FastAPI
│   │   └── types/
│   │       └── index.ts                    # Definisi Interface TypeScript
│   ├── package.json
│   ├── tsconfig.json
│   └── README.md
├── DESIGN.md                               # Pedoman Desain Anti-Slop SATRIA-PV
├── AGENTS.md                               # Petunjuk Agen AI & Pointer Anti-Slop
├── README.md                               # Dokumentasi Arsitektur Utama
└── .gitignore
```

---

## 🚀 Panduan Instalasi & Menjalankan Sistem

### 1. Menjalankan Backend (FastAPI)
```bash
# Masuk ke direktori backend
cd backend

# Pasang dependensi Python
pip install -r requirements.txt

# Jalankan REST API Server
python -m app.main --server --port 8000
```
Server berjalan di `http://localhost:8000` dengan Swagger UI di `http://localhost:8000/docs`.

### 2. Menjalankan Frontend (Next.js)
```bash
# Masuk ke direktori frontend
cd frontend

# Pasang paket Node.js
npm install

# Jalankan development server
npm run dev
```
Dashboard dapat diakses di peramban pada alamat `http://localhost:3000`.

### 3. Eksekusi CLI Cepat
```bash
python main.py --lat -10.1772 --lon 123.6070 --region "Kupang, NTT"
```

---

## 🔬 Spesifikasi Respon JSON Backend (`POST /api/analyze`)

```json
{
  "location_info": {
    "latitude": -10.1772,
    "longitude": 123.6070,
    "region_name": "Kupang, Nusa Tenggara Timur"
  },
  "spatial_temporal_summary": {
    "avg_uvb_radiation": 124.5,
    "avg_module_temp": 58.2,
    "avg_humidity": 52.1
  },
  "training_metrics": {
    "model_name": "XGBoost + Optuna (Site-Adapted)",
    "r2_score": 0.942,
    "mae": 0.018,
    "rmse": 0.025,
    "loss_history": [0.45, 0.28, 0.15, 0.08, 0.035]
  },
  "prescriptive_material_recipe": {
    "tco_structure": "ITO/ZnO/ITO Trilayer",
    "total_tco_thickness_nm": 70,
    "zno_buffer_thickness_nm": 12,
    "p_emitter_boron_doping_percent": 2.0,
    "target_pce_percent": 18.48,
    "estimated_plr_percent_per_year": 1.35,
    "indium_saving_percent": 14.0
  },
  "xai_explanation": {
    "top_shap_features": [
      {"feature": "UV-B Radiation Dosage", "impact_score": 0.42},
      {"feature": "Solar Zenith Angle (SZA)", "impact_score": 0.28},
      {"feature": "Module Temperature (Tm)", "impact_score": 0.18}
    ],
    "lime_explanation": [
      {"feature": "UV_B > 120 kJ/m²", "weight": 0.38},
      {"feature": "Tm > 55 °C", "weight": 0.26},
      {"feature": "RH > 70 %", "weight": -0.12}
    ]
  },
  "dynamic_policy_recommendation": {
    "silica_supply_source": "Cadangan Silika Wilayah Sulawesi / Nusa Tenggara",
    "policy_framework": "Kepmen ESDM No. 296K/2023 & Prioritas Nasional 5 RPJMN 2025-2029",
    "strategic_action": "Direkomendasikan penggelaran modul SHJ Grade-A dengan penambahan ketebalan protective buffer layer ZnO untuk PLTS Terpusat skala besar di NTT guna menahan paparan UV ekstrem.",
    "economic_value_added_multiplier": "25x"
  }
}
```

