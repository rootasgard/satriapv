# 🚀 DOKUMEN ARSITEKTUR SISTEM & RENCANA IMPLEMENTASI MASTER
## **SATRIA-PV: Site-Adaptive Tropical Resilient Intelligent Architecture for Photovoltaics**
*Sistem Pendukung Keputusan Berbasis AI (AI-DSS) untuk Rekayasa Material Sel Surya Silicon Heterojunction (SHJ) & Kebijakan Hilirisasi Silika Nasional Indonesia*

---

## 1. Deskripsi Ringkasan Sistem

**SATRIA-PV** adalah aplikasi web interaktif *Full-Stack* berbasis kecerdasan buatan (*AI-Driven Decision Support System*) yang dirancang khusus untuk memecahkan dua tantangan strategis nasional:
1. **Ketahanan Iklim Tropis Ekstrem Modul SHJ**: Mengatasi kerentanan fotodegradasi *Ultraviolet-Induced Degradation* (UVID) dan *thermal derating* pada sel surya *Silicon Heterojunction* (SHJ) di wilayah tropis Indonesia melalui preskripsi fisik racikan lapisan heterostruktur yang adaptif terhadap mikroklimat lokal (*site-adaptive*).
2. **Hilirisasi Pasir Silika & Transisi Energi**: Menghubungkan kebutuhan spesifikasi material sel surya dengan potensi cadangan pasir silika regional Indonesia, merujuk langsung pada **Kepmen ESDM No. 296.K/MB.01/MEM/B/2023** dan **Prioritas Nasional 5 RPJMN 2025–2029**.

Setiap kali pengguna memilih koordinat geografis di kepulauan Indonesia:
1. **Pengambilan Multi-Sumber**: Sistem menarik data iklim spasial-temporal secara *real-time* dari NASA POWER (reanalisis satelit), Open-Meteo (NWP resolusi tinggi), dan BMKG (observasi stasiun lokal terestrial ADM4).
2. **Ekstraksi Fitur Fisis**: Menghitung temperatur modul Faiman ($T_m$), laju kinetika degradasi Arrhenius ($k$), dosis UV-B kumulatif, dan *Solar Zenith Angle* (SZA).
3. **Two-Stage Calibrated Ensemble Training**: Mengeksekusi pelatihan *on-demand* dengan pembagian kronologis (*time-aware split* 70/30) berbasis *ensemble* XGBoost + LightGBM teroptimasi Optuna, lalu dikalibrasi terhadap data in-situ BMKG (*site-adaptation*).
4. **Preskripsi Fisik Rekayasa Lapisan**: Merumuskan racikan lapisan SHJ optimal (struktur *trilayer* TCO ITO/ZnO/ITO 70 nm, ketebalan *buffer layer* ZnO 8–14 nm, *doping* boron emiter $p\text{-nc-Si:H}$ 1,8%–2,2%, target efisiensi $\approx 18,5\%$, dan penghematan Indium hingga 14%).
5. **Proyeksi Energy Yield & Respon Termal**: Menghitung estimasi output energi listrik ($kWh/m^2/\text{tahun}$ dan $kWh/kWp/\text{tahun}$), energi terselamatkan (*saved energy*), *Performance Ratio* ($PR_T$), rugi-rugi *thermal derating*, dan profil bulanan (Kivambe et al., 2025).
6. **Visualisasi 3D Interaktif**: Merender model 3D lapisan sel surya SHJ secara prosedural di WebGL/Three.js dengan ketebalan fisik skala nyata.
7. **Transparansi AI (SHAP & LIME)**: Menampilkan kontribusi fitur fisis peramal degradasi secara transparan.
8. **Rekomendasi Hilirisasi Silika Dinamis**: Memberikan rekomendasi pasokan pasir kuarsa, rantai pasok industri wafer/ingot, dan proyeksi nilai tambah ekonomi (25x) sesuai posisi koordinat.

---

## 2. Arsitektur Teknologi & Tech Stack Terpadu

* **Frontend Framework:** Next.js (App Router, Turbopack), React 19, TypeScript.
* **Styling & Design System:** Tailwind CSS, Lucide React, Clean Minimalist Dark/Light Mode.
* **Komputasi Geospasial & Peta:** Leaflet.js, React-Leaflet, CartoDB Positron basemap.
* **Visualisasi Grafik & Data:** Recharts (Dual Y-Axis, Area/Line/Bar, responsive container).
* **Visualisasi 3D Prosedural:** Three.js / React Three Fiber (`@react-three/fiber`, `@react-three/drei`).
* **Backend API Server:** Python 3.11+, FastAPI, Uvicorn, Pydantic v2.
* **Machine Learning & Optimasi:** Scikit-Learn, XGBoost, LightGBM, Optuna, NumPy, Pandas.
* **Explainable AI (XAI):** SHAP (*TreeExplainer*), LIME (*LimeTabularExplainer*).
* **Serverless Client-Side Fallback:** Pyodide WebAssembly Web Worker (`ml-worker.js`) untuk kapabilitas *serverless standalone*.

---

## 3. Struktur Repositori Monorepo

```text
satria-pv/
├── backend/
│   ├── notebooks/
│   │   ├── 01_data_api_exploration.ipynb   # Ingest API, alignment temporal, pra-pemrosesan
│   │   ├── 02_model_training_optuna.ipynb   # Two-Stage Ensemble, Optuna, kalibrasi BMKG
│   │   └── 03_xai_shap_lime.ipynb          # Ekstraksi nilai kontribusi fitur SHAP & LIME
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                         # Entrypoint FastAPI Server & routing REST API
│   │   ├── api_fetcher.py                  # Client NASA POWER, Open-Meteo, & BMKG ADM4
│   │   ├── physics_engine.py               # Model Faiman, kinetika Arrhenius, & Energy Yield
│   │   ├── ml_engine.py                    # Two-Stage Calibrated Ensemble & Preskripsi Material
│   │   ├── xai_engine.py                   # SHAP TreeExplainer & LIME Tabular Explainer
│   │   └── policy_engine.py                # Pemetaan hilirisasi silika & Kepmen ESDM 296K/2023
│   ├── requirements.txt
│   └── README.md
├── frontend/
│   ├── public/
│   │   └── workers/
│   │       └── ml-worker.js                # Pyodide Wasm Web Worker untuk on-demand ML
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx                    # Main Mission Control Dashboard (5 Tahap)
│   │   │   └── globals.css
│   │   ├── components/
│   │   │   ├── AnalysisSidebar.tsx         # Sidebar navigasi alur kerja (Sticky)
│   │   │   ├── MapPicker.tsx               # Peta geospasial Leaflet & resolver BMKG
│   │   │   ├── MultiSourceDataView.tsx     # Tabel dataset spasial multi-sumber
│   │   │   ├── MultiSourceChartsView.tsx   # Grafik telemetri multi-parameter (Dual Y-Axis)
│   │   │   ├── LiveTraining.tsx            # Live training progress, metrik ensemble, & RMSE
│   │   │   ├── Solar3DView.tsx             # Visualizer 3D stack lapisan sel surya SHJ
│   │   │   ├── EnergyYieldCard.tsx         # Proyeksi energi tahunan & bulanan (kWh/m² & kWh/kWp)
│   │   │   ├── XaiDashboard.tsx            # Dashboard transparansi SHAP & LIME
│   │   │   ├── PolicyPanel.tsx             # Rekomendasi kebijakan hilirisasi silika regional
│   │   │   └── ThemeToggle.tsx             # Kontrol tema Dark/Light
│   │   ├── services/
│   │   │   └── api.ts                      # Client HTTP penarik backend FastAPI
│   │   ├── context/
│   │   │   └── ThemeContext.tsx            # Penyedia context tema aplikasi
│   │   └── types/
│   │       └── index.ts                    # Deklarasi kontrak tipe TypeScript
│   ├── package.json
│   ├── tailwind.config.ts
│   └── tsconfig.json
├── plan.md                                 # Dokumen Arsitektur & Rencana Implementasi Master
└── README.md
```

---

## 4. Metodologi Komputasi & Pemodelan Fisis

### 4.1 Pilar 1: Two-Stage Calibrated Multi-Model Ensemble
Untuk mengatasi bias reanalisis satelit tanpa membebankan pemilihan model kepada pengguna, SATRIA-PV menerapkan *Two-Stage Calibrated Ensemble*:

#### **Tahap 1: Multi-Model Stacking (NASA POWER + Open-Meteo)**
* **Sub-Model A (NASA POWER Focus)**: Dilatih menggunakan **XGBoost Regressor** teroptimasi Bayesian (Optuna), difokuskan pada pola historis radiasi UV-B, *Solar Zenith Angle* (SZA), dan variasi temperatur makro.
* **Sub-Model B (Open-Meteo Focus)**: Dilatih menggunakan **LightGBM Regressor** teroptimasi Optuna, merespons dinamika fluktuasi cepat kelembapan relatif lokal ($RH$), kecepatan angin ($v$), dan tutupan awan resolusi tinggi.
* **Optimal Blending**: Prediksi awal dihitung melalui pembobotan terkalibrasi:
  $$Y_{\text{ensemble}} = w_A \cdot Y_A + w_B \cdot Y_B$$
  di mana $w_A$ dan $w_B$ dioptimalkan secara dinamis berdasarkan galat historis ($RMSE$ atau $MAE$).

#### **Tahap 2: Site-Adaptation & Kalibrasi Bias Lokal BMKG**
Merujuk metodologi *site-adaptation* (Narvaez et al., 2021), data in-situ ground station BMKG bertindak sebagai acuan *local ground-truth benchmark*:
$$Y_{\text{final}} = f_{\text{calib}}(Y_{\text{ensemble}}, T_{a,\text{BMKG}}, RH_{\text{BMKG}})$$
Site-adaptation terbukti meningkatkan korelasi data ($R^2$) dari $0,82$ menjadi $>0,95$ dan mereduksi bias lokal hingga $38\%$.

---

### 4.2 Pilar 2: Model Termal Faiman & Efisiensi Operasional SHJ (Kivambe et al., 2025)
Sistem mengintegrasikan formulasi fisis unjuk kerja sel surya SHJ di lingkungan tropis:

1. **Temperatur Kerja Modul ($T_m$) - Model Faiman:**
   $$T_m = T_a + \frac{G_{\text{POA}}}{U_0 + U_1 \cdot v}$$
   * $T_a$: Temperatur ambien (°C)
   * $G_{\text{POA}}$ / $GHI$: Iradiansiasi surya global pada bidang modul ($W/m^2$)
   * $v$: Kecepatan angin ($m/s$)
   * $U_0 = 26,86\text{ W/m}^2\text{K}$ (koefisien transfer panas konstan struktur silikon)
   * $U_1 = 6,20\text{ Ws/m}^3\text{K}$ (koefisien pendinginan konvektif angin)

2. **Efisiensi Terkoreksi Temperatur ($\eta_{PV}$):**
   Sel surya SHJ memiliki keunggulan koefisien temperatur daya rated yang rendah ($\gamma_{Pmax} = -0,26\%/^\circ\text{C}$):
   $$\eta_{PV} = \eta_{\text{STC}} \cdot \left[ 1 + \gamma_{Pmax} \cdot (T_m - 25^\circ\text{C}) \right]$$
   Di mana $\eta_{\text{STC}} \approx 18,48\% - 18,75\%$.

3. **Performance Ratio Terkoreksi Suhu ($PR_T$):**
   $$PR_T = \frac{\sum P_{\text{actual}}}{\sum P_{\text{STC}}} \times 100\% \approx 82\% - 85\%$$

4. **Proyeksi Specific Energy Yield Tahunan ($EY_{\text{annual}}$):**
   $$EY_{\text{annual}} = \sum_{t=1}^{8760} \left( \frac{G_{\text{POA},t}}{1000} \cdot \eta_{PV,t} \cdot \eta_{\text{BOS}} \cdot (1 - \text{PLR} \cdot t_{\text{year}}) \right)$$
   Dinyatakan dalam dua satuan standar industri:
   * **$kWh/m^2/\text{tahun}$**: Output energi per meter persegi luas panel.
   * **$kWh/kWp/\text{tahun}$**: Output energi spesifik terhadap kapasitas nominal terpasang.

5. **Mitigasi Rugi Termal & Energi Terselamatkan (*Saved Energy*):**
   $$\text{Saved Energy} = EY_{\text{adapted (SHJ)}} - EY_{\text{unadapted (Baseline c-Si)}}$$

---

### 4.3 Pilar 3: Rekayasa Material Preskriptif & Mitigasi Degradasi UVID
Untuk menahan pemutusan ikatan pasivasi $\text{Si–H}$ pada antarmuka $i\text{-a-Si:H}/c\text{-Si}$ akibat paparan UV-B dan panas ekstrem:
* **Penguncian Doping Emiter $p\text{-nc-Si:H}$**: Mengatur konsentrasi doping boron ($C_B \approx 1,8\% - 2,2\%$) untuk menghambat migrasi atom hidrogen tak terikat (*Non-Bonded Hydrogen*, NBHs).
* **Buffer Layer ZnO pada Trilayer TCO ITO/ZnO/ITO**: Ketebalan total TCO dijaga 70 nm untuk interferensi optik optimal. Ketebalan lapisan penyangga ZnO dinaikkan menjadi $12 - 14\text{ nm}$ pada wilayah radiasi UV-B tinggi (misal: NTT, pesisir pantai) guna menahan *sputtering damage* dan degradasi optoelektronik.
* **Penghematan Indium**: Subtitusi parsial ITO dengan ZnO menghemat konsumsi material kritis Indium hingga **14%**.

---

### 4.4 Pilar 4: Transparansi AI (SHAP & LIME) & Kebijakan Hilirisasi Dinamis
* **SHAP & LIME Engine**: Mengekstrak nilai kontribusi lokal setiap variabel iklim ($GHI$, $UV\text{-}B$, $SZA$, $T_m$, $RH$, $v$) terhadap percepatan laju degradasi target ($PLR$).
* **Pemetaan Hilirisasi Silika**: Menghubungkan lokasi analisis dengan sentra cadangan pasir kuarsa nasional:
  * *Jawa (175,9 juta ton)*: Klaster manufaktur hilir panel surya & industri kaca fotovoltik.
  * *Kepulauan Riau / Bangka Belitung*: Cadangan silika high-purity untuk pemurnian *Solar Grade Silicon* (SoG-Si 99,9999%).
  * *Kalimantan & Sulawesi*: Koridor industri peleburan metalurgi silikon (*Silicon Metal*).
  * *Nusa Tenggara & Papua*: Kawasan prioritas elektrifikasi PLTS Terpusat adaptif UV ekstrem.

---

## 5. Spesifikasi Kontrak Data Transfer JSON (`POST /api/analyze`)

```json
{
  "location_info": {
    "latitude": -10.1772,
    "longitude": 123.607,
    "region_name": "Kupang, Nusa Tenggara Timur"
  },
  "spatial_temporal_summary": {
    "avg_uvb_radiation": 124.5,
    "avg_uvb_radiation_wm2": 124.5,
    "avg_ambient_temp_c": 29.4,
    "avg_module_temp": 58.2,
    "avg_module_temp_c": 58.2,
    "avg_humidity": 52.1,
    "avg_humidity_percent": 52.1
  },
  "training_metrics": {
    "model_name": "Two-Stage Calibrated Ensemble (XGBoost + LightGBM)",
    "model_architecture": "Two-Stage Calibrated Ensemble (XGBoost + LightGBM)",
    "ensemble_weights": {
      "nasa_submodel_wA": 0.55,
      "openmeteo_submodel_wB": 0.45
    },
    "bmkg_site_adaptation_status": "Calibrated with Local In-Situ Data",
    "r2_score": 0.958,
    "mae": 0.014,
    "rmse": 0.021,
    "loss_history": [0.045, 0.038, 0.031, 0.027, 0.024, 0.022, 0.021, 0.021]
  },
  "prescriptive_material_recipe": {
    "tco_structure": "ITO/ZnO/ITO Trilayer",
    "total_tco_thickness_nm": 70,
    "zno_buffer_thickness_nm": 12,
    "p_emitter_boron_doping_percent": 2.0,
    "target_pce_percent": 18.48,
    "estimated_plr_percent_per_year": 1.25,
    "indium_saving_percent": 14.0
  },
  "energy_yield_prediction": {
    "annual_energy_yield_kwh_m2": 312.45,
    "baseline_unadapted_yield_kwh_m2": 268.10,
    "saved_energy_via_prescription_kwh_m2": 44.35,
    "annual_energy_yield_kwh_kwp": 1785.4,
    "baseline_unadapted_yield_kwh_kwp": 1532.1,
    "saved_energy_via_prescription_kwh_kwp": 253.3,
    "performance_ratio_pr_percent": 83.2,
    "thermal_derating_loss_percent": 6.8,
    "reference_citation": "Kivambe et al. (2025) & Faiman Thermal Model",
    "monthly_yield_breakdown_kwh_m2": [
      24.1, 22.8, 25.4, 26.2, 28.5, 27.9,
      28.1, 29.4, 28.8, 27.2, 24.5, 21.55
    ]
  },
  "xai_explanation": {
    "top_shap_features": [
      {"feature": "Plane of Array Irradiance (GPOA)", "impact_score": 0.46},
      {"feature": "UV-B Radiation Dosage", "impact_score": 0.32},
      {"feature": "Module Temperature (Tm)", "impact_score": 0.22}
    ],
    "lime_explanation": [
      {"feature": "UV_B > 0.25 W/m²", "weight": 0.35},
      {"feature": "Tm_Faiman > 55.0 °C", "weight": 0.28}
    ]
  },
  "dynamic_policy_recommendation": {
    "silica_supply_source": "Cadangan Silika Wilayah Sulawesi / Nusa Tenggara",
    "policy_framework": "Kepmen ESDM No. 296K/2023 & Prioritas Nasional 5 RPJMN 2025-2029",
    "strategic_action": "Dengan proyeksi produksi 312.45 kWh/m²/tahun (1785.4 kWh/kWp/tahun) dan proteksi UVID, alokasi modul SHJ terpreskripsi di Kupang mampu menghemat potensi kerugian termal hingga 6.8% dibanding modul konvensional.",
    "economic_value_added_multiplier": "25x"
  },
  "chart_data": [
    {
      "timestamp": "2024-01-01 00:00",
      "GHI": 0.0,
      "Ta": 26.5,
      "Tm_Faiman": 26.5,
      "UV_B": 0.0,
      "RH": 85.0,
      "Degradation_Rate_k": 0.000001
    }
  ]
}
```

---

## 6. Alur Kerja Dashboard Antarmuka (5-Step Mission Control)

Panel navigasi sebelah kiri bersifat **Sticky** (`lg:sticky lg:top-20`) dan memandu pengguna melalui 5 tahap analitis:

* **Step 1: Pilih Lokasi**: Peta interaktif Leaflet dengan penanda pin koordinat dinamis, *preset stations* iklim Indonesia, dan pencarian otomatis desa/kecamatan BMKG ADM4 terdekat.
* **Step 2: Dataset Spasial**: Tampilan data tabular multi-sumber (Open-Meteo, NASA POWER, BMKG, Data Training), dilengkapi pencarian data waktu, seleksi parameter dinamis, paginasi cepat, dan tombol ekspor CSV.
* **Step 3: Model Training**: Pengaturan iterasi Optuna Bayesian, visualisasi *real-time* pelatihan model, arsitektur Two-Stage Ensemble, status kalibrasi BMKG, metrik evaluasi ($R^2$, MAE, RMSE), dan kurva penurunan galat fungsi objektif.
* **Step 4: Visualisasi Grafik**: Grafik interaktif Recharts dengan *Dual Y-Axis*, selector sumber data API di sidebar (*two-way sync*), pill pemilihan parameter telemetri, dan toggle bentuk kurva (*Garis / Area Spektral / Diagram Batang*).
* **Step 5: Hasil Preskriptif**:
  1. *Model Rekayasa SHJ (3D)*: Rendering stack heterostruktur SHJ 3D prosedural dengan Three.js.
  2. *Proyeksi Energi Terbarukan*: Kartu metrik komparasi produksi energi ($kWh/m^2$ & $kWh/kWp$), PR, penghematan energi, rugi termal, dan diagram batang distribusi bulanan.
  3. *Explainable AI & Kebijakan*: Tampilan *single-column* terpadu memuat transparansi SHAP/LIME dan rekomendasi hilirisasi silika Kepmen ESDM 296K/2023.

---

## 7. Matriks Dokumen Riset Notebooks (`backend/notebooks/`)

| File Notebook | Fokus Metodologi & Algoritma | Input Utama | Output Pembuktian |
| :--- | :--- | :--- | :--- |
| `01_data_api_exploration.ipynb` | Eksplorasi API iklim, *time-alignment*, & pra-pemrosesan data | REST API NASA, Open-Meteo, BMKG | Dataset gabungan terkalibrasi & profil iklim tropis |
| `02_model_training_optuna.ipynb` | Pelatihan Two-Stage Ensemble (XGBoost + LightGBM), Optuna, & Site-Adaptation BMKG | Feature matrix fisis Faiman & Arrhenius | Sub-model $w_A/w_B$, skor $R^2 > 0.95$, RMSE, & formula preskripsi |
| `03_xai_shap_lime.ipynb` | Transparansi keputusan model berbasis fisika atmosfer & semikonduktor | Model terlatih & scaler fitur | Grafik SHAP summary, dependence plot, & visualisasi bobot LIME |

---

## 8. Status Implementasi & Langkah Sinkronisasi Aplikasi

- [x] Struktur mono-repo & konfigurasi Next.js + FastAPI.
- [x] Formula fisis Faiman & Arrhenius pada `physics_engine.py`.
- [x] Estimasi output energi listrik `compute_energy_yield_prediction` dengan dual metric ($kWh/m^2$ & $kWh/kWp$) serta kalkulasi dinamis berbasis periode historis aktual (bukan dipaksa tahunan).
- [x] Pembaruan Two-Stage Calibrated Ensemble pada `ml_engine.py` (XGBoost + LightGBM + Optuna + BMKG site-adaptation metadata).
- [x] Sinkronisasi schema respon `main.py` dengan metadata arsitektur ensemble & rujukan ilmiah Kivambe et al. (2025).
- [x] Komponen frontend `EnergyYieldCard.tsx` dengan dukungan unit dinamis $kWh/m^2$ & $kWh/kWp$, distribusi bulanan periode kustom, referensi sitasi, dan dark/light mode.
- [x] Komponen frontend `LiveTraining.tsx` dengan badge Two-Stage Ensemble & kalibrasi BMKG.
- [x] Sidebar sticky dan selector Sumber API Step 4.
- [x] Single-column layout Step 5 (Model 3D, Proyeksi Energi, XAI & Kebijakan).
- [x] Kompilasi Next.js Turbopack bebas galat (0 TypeScript error).
