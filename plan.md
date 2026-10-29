# **🚀 SYSTEM ARCHITECTURE & IMPLEMENTATION PLAN**

## **SATRIA-PV**

### **1\. Deskripsi Ringkasan Sistem**

Aplikasi web interaktif berbasis AI (*Full-Stack Web App*) yang berfungsi sebagai **Sistem Pendukung Keputusan Berbasis AI (AI-Driven Decision Support System)** untuk rekayasa material sel surya *Silicon Heterojunction* (SHJ) dan kebijakan hilirisasi silika nasional di Indonesia.

Setiap kali pengguna memilih koordinat iklim di peta Indonesia, sistem secara **dinamis dan *real-time*** akan:

1. Menarik data iklim spasial-temporal lokasi via REST API (NASA POWER, Open-Meteo, BMKG).  
2. Memuat & menampilkan visualisasi data iklim lokasi (UV-B, temperatur modul \\\\(T\_m\\\\), kelembapan).  
3. Melakukan eksekusi *On-Demand Training & Fine-Tuning* model Machine Learning dengan *progress bar* dan kurva *loss function* interaktif.  
4. Menghasilkan preskripsi fisik racikan material sel surya SHJ yang *site-adaptive* (misal: *trilayer* TCO ITO/ZnO/ITO 70 nm, *doping* boron 2%).  
5. Merender **Model 3D Lapisan Sel Surya SHJ** secara prosedural di mana ketebalan dan spesifikasi visual lapisan berubah sesuai hasil *training*.  
6. Menampilkan transparansi keputusan AI melalui **Explainable AI (SHAP & LIME)**.  
7. Menghasilkan **Rekomendasi Kebijakan Hilirisasi Silika Regional Dinamis** yang terintegrasi dengan pemetaan cadangan pasir silika Indonesia, Kepmen ESDM No. 296K/2023, dan RPJMN 2025–2029.

### **2\. Tehnologi Utama (Tech Stack)**

* **Backend:** Python 3.11+, FastAPI, Pandas, NumPy, Scikit-Learn, XGBoost, LightGBM, TabNet, Optuna, SHAP, LIME.  
* **Frontend:** Next.js 14+ (App Router), TypeScript, Tailwind CSS, Lucide React, Recharts / Chart.js.  
* **Interactive Map:** Leaflet.js / React-Leaflet.  
* **3D Visualization:** Three.js / React Three Fiber (@react-three/fiber, @react-three/drei).  
* **Deployment:** Vercel (Frontend), Render / Hugging Face Spaces (Backend FastAPI), GitHub (Repository).

### **3\. Struktur Folder Repositori (Mono-Repo)**

shj-solar-adaptive-app/

├── backend/

│   ├── notebooks/

│   │   ├── 01\_data\_api\_exploration.ipynb

│   │   ├── 02\_model\_training\_optuna.ipynb

│   │   └── 03\_xai\_shap\_lime.ipynb

│   ├── app/

│   │   ├── \_\_init\_\_.py

│   │   ├── main.py              \# Entrypoint FastAPI Server

│   │   ├── api\_fetcher.py       \# Intersepsi REST API NASA/Open-Meteo/BMKG

│   │   ├── physics\_engine.py    \# Perhitungan Tm Faiman & Kinetika Arrhenius

│   │   ├── ml\_engine.py         \# On-Demand Training & Preskripsi Model

│   │   ├── xai\_engine.py        \# Ekstraksi SHAP & LIME

│   │   └── policy\_engine.py     \# Logika Kebijakan Hilirisasi Silika

│   ├── requirements.txt

│   └── README.md

├── frontend/

│   ├── public/

│   ├── src/

│   │   ├── app/

│   │   │   ├── layout.tsx

│   │   │   └── page.tsx          \# Main Dashboard

│   │   ├── components/

│   │   │   ├── MapPicker.tsx     \# Peta Interaktif Koordinat

│   │   │   ├── WeatherCharts.tsx \# Grafik Spasial-Temporal

│   │   │   ├── LiveTraining.tsx  \# Live Progress & Loss Curve

│   │   │   ├── Solar3DView.tsx   \# Visualizer 3D Stack Lapisan SHJ

│   │   │   ├── XaiDashboard.tsx  \# Display SHAP & LIME

│   │   │   └── PolicyPanel.tsx   \# Panel Kebijakan Hilirisasi Dinamis

│   │   ├── services/

│   │   │   └── api.ts            \# Client penarik backend FastAPI

│   │   └── types/

│   │       └── index.ts          \# Interface TypeScript

│   ├── package.json

│   ├── tailwind.config.js

│   └── README.md

├── README.md

└── .gitignore

### **4\. Tahapan Eksekusi Kode (Step-by-Step Build Plan)**

#### **Fase 1: Setup Backend & Service API (Python / FastAPI)**

*  Buat virtual environment Python dan pasang library: fastapi, uvicorn, pandas, numpy, scikit-learn, xgboost, lightgbm, optuna, shap, lime, requests.  
*  **Modul api\_fetcher.py**: Buat fungsi penarik data histori cuaca dari Open-Meteo / NASA POWER berdasarkan input latitude dan longitude.  
*  **Modul physics\_engine.py**: Hitung temperatur modul \\\\(T\_m \= T\_a \+ \\frac{G}{U\_0 \+ U\_1 \\cdot v}\\\\) (Model Faiman) serta konstanta kinetika degradasi Arrhenius \\\\(k \= A \\cdot \\exp(-E\_a / k\_B T\_m)\\\\).  
*  **Modul ml\_engine.py**:  
* Implementasi *time-aware chronological split* 70/30.  
* Implementasi fungsi *On-Demand Training* berbasis XGBoost/LightGBM yang teroptimasi Optuna.  
* Hasilkan output preskripsi: Ketebalan *trilayer* TCO ITO/ZnO/ITO (target 70 nm), *doping* boron (2%), target PCE (\~18,5%), dan estimasi PLR (%/tahun).  
*  **Modul xai\_engine.py**: Hitung bobot kontribusi fitur SHAP dan LIME secara dinamis berdasarkan data lokasi.  
*  **Modul policy\_engine.py**: Buat pemeta kebijakan dinamis yang mengaitkan lokasi koordinat dengan jarak cadangan pasir silika nasional (misal: Jawa 175,9 juta ton, Kaltim, NTT), Kepmen ESDM No. 296K/2023, serta rekomendasi alokasi industri.  
*  **main.py**: Ekspos endpoint FastAPI POST /api/analyze yang mengembalikan respon JSON terstruktur lengkap.

#### **Fase 2: Setup Frontend & Komponen UI (Next.js \+ Tailwind)**

*  Inisialisasi Next.js 14 App Router dengan Tailwind CSS & Lucide Icons.  
*  **Komponen MapPicker.tsx**: Integrasikan React-Leaflet agar user dapat mengklik titik mana saja di peta Indonesia dan mendapatkan koordinat lat, lon.  
*  **Komponen WeatherCharts.tsx**: Tampilkan grafik deret waktu radiasi UV-B, temperatur modul \\\\(T\_m\\\\), dan kelembapan menggunakan Recharts.  
*  **Komponen LiveTraining.tsx**: Tampilkan indikator status *live training*, *progress bar*, serta kurva penurunan *loss function*.

#### **Fase 3: Rendering 3D Procedural (React Three Fiber)**

*  Pasang @react-three/fiber dan @react-three/drei.  
*  **Komponen Solar3DView.tsx**:  
* Render objek 3D *stack* lapisan sel surya SHJ (Ag Grid / TCO Depan / p-a-Si:H / i-a-Si:H / n-c-Si Wafer / i-a-Si:H / n-a-Si:H / TCO Belakang / Ag Grid).  
* Hubungkan skala ketebalan (skala sumbu Y pada mesh 3D) dengan nilai preskripsi yang dikembalikan oleh backend.  
* Tambahkan kontrol rotasi 3D interaktif (*OrbitControls*) dan anotasi label spesifikasi *real-time*.

#### **Fase 4: Integrasi End-to-End & Panel Kebijakan**

*  **Komponen XaiDashboard.tsx**: Tampilkan grafik batang bobot kontribusi fitur SHAP dan LIME.  
*  **Komponen PolicyPanel.tsx**: Tampilkan narasi dan rekomendasi kebijakan hilirisasi dinamis yang memuat analisis rantai pasok silika lokal, proyeksi nilai tambah (25x), dan keselarasan RPJMN 2025–2029.  
*  Menghubungkan seluruh komponen di src/app/page.tsx sehingga data mengalir secara dinamis saat user mengklik peta.

#### **Fase 5: Dokumentasi Notebook & Deployment**

*  Lengkapi folder backend/notebooks/ dengan file .ipynb yang memuat dokumentasi eksperimen, evaluasi statistik (\\\\(R^2\\\\), MAE, RMSE), dan grafik SHAP untuk keperluan pembuktian riset tesis.  
*  Buat file README.md utama di root folder yang memuat diagram arsitektur, panduan instalasi lokal, serta tautan *live demo*.  
*  Deploy Frontend ke Vercel dan Backend ke Render / Hugging Face Spaces.

### **5\. Spesifikasi Respon JSON Backend (POST /api/analyze)**

{

  "location\_info": {

    "latitude": \-10.17,

    "longitude": 123.58,

    "region\_name": "Kupang, Nusa Tenggara Timur"

  },

  "spatial\_temporal\_summary": {

    "avg\_uvb\_radiation": 124.5,

    "avg\_module\_temp": 58.2,

    "avg\_humidity": 52.1

  },

  "training\_metrics": {

    "model\_name": "XGBoost \+ Optuna (Site-Adapted)",

    "r2\_score": 0.942,

    "mae": 0.018,

    "rmse": 0.025,

    "loss\_history": \[0.45, 0.28, 0.15, 0.08, 0.035\]

  },

  "prescriptive\_material\_recipe": {

    "tco\_structure": "ITO/ZnO/ITO Trilayer",

    "total\_tco\_thickness\_nm": 70,

    "zno\_buffer\_thickness\_nm": 12,

    "p\_emitter\_boron\_doping\_percent": 2.0,

    "target\_pce\_percent": 18.48,

    "estimated\_plr\_percent\_per\_year": 1.35,

    "indium\_saving\_percent": 14.0

  },

  "xai\_explanation": {

    "top\_shap\_features": \[

      {"feature": "UV-B Radiation Dosage", "impact\_score": 0.42},

      {"feature": "Solar Zenith Angle (SZA)", "impact\_score": 0.28},

      {"feature": "Module Temperature (Tm)", "impact\_score": 0.18}

    \]

  },

  "dynamic\_policy\_recommendation": {

    "silica\_supply\_source": "Cadangan Silika Wilayah Sulawesi / Nusa Tenggara",

    "policy\_framework": "Kepmen ESDM No. 296K/2023 & Prioritas Nasional 5 RPJMN 2025-2029",

    "strategic\_action": "Direkomendasikan penggelaran modul SHJ Grade-A dengan penambahan ketebalan protective buffer layer ZnO untuk PLTS Terpusat skala besar di NTT guna menahan paparan UV ekstrem.",

    "economic\_value\_added\_multiplier": "25x"

  }

}

### **6\. Petunjuk Eksekusi untuk Google Antigravity**

**Instruksi untuk AI Agent:**

*"Gunakan dokumen Master Implementation Plan di atas sebagai spesifikasi utama proyek. Mulailah dengan membuat struktur folder mono-repo shj-solar-adaptive-app/, lalu buat file backend/requirements.txt dan backend/app/main.py sesuai spesifikasi API di atas. Setelah backend siap, lanjutkan ke pembuatan frontend Next.js dengan Three.js untuk visualisasi 3D lapisan sel surya SHJ."*

💡 **Status:** Dokumen rencana ini sudah utuh, rapi, dan siap disalin ke lingkungan kerja **Google Antigravity** Anda untuk memulai proses pembangunannya secara otomatis. Selamat berkarya\!

