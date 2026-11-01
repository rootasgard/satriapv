# 🚀 MASTER IMPLEMENTATION PLAN & ARSITEKTUR SISTEM
## **SATRIA-PV: Site-Adaptive Tropical Resilient Intelligent Architecture for Photovoltaics**
*Sistem Pendukung Keputusan Berbasis AI (AI-DSS) untuk Rekayasa Material Sel Surya Silicon Heterojunction (SHJ) & Kebijakan Hilirisasi Silika Nasional Indonesia*

---

## 1. Ringkasan Eksekutif & Konteks Strategis Nasional

**SATRIA-PV** adalah platform komputasi preskriptif dan *Decision Support System* (AI-DSS) berbasis web generasi mutakhir yang dikembangkan untuk menjawab dua tantangan vital transisi energi nasional di Indonesia:
1. **Ketahanan Iklim Tropis Ekstrem Modul SHJ (*Silicon Heterojunction*)**:
   Mengatasi kerentanan fotodegradasi *Ultraviolet-Induced Degradation* (UVID) dan *thermal derating* pada sel surya heterojunction di kawasan tropis lembap Indonesia melalui perumusan preskriptif heterostruktur lapisan nanometer yang adaptif terhadap mikroklimat lokal (*site-adaptive*).
2. **Hilirisasi Pasir Silika & Kedaulatan Rantai Pasok**:
   Menghubungkan parameter kebutuhan rekayasa material fotovoltik secara langsung dengan potensi cadangan pasir silika regional Indonesia, merujuk langsung pada **Keputusan Menteri ESDM No. 296.K/MB.01/MEM/B/2023** dan **Prioritas Nasional 5 RPJMN 2025–2029**.

Aplikasi ini mengadopsi arsitektur **Pure Client-Side Next.js 14 App Router (TypeScript murni)** dengan kemampuan kompilasi statis penuh (`output: 'export'`) yang dipublikasikan secara otomatis melalui GitHub Pages CI/CD, tanpa ketergantungan pada backend server eksternal, namun tetap mempertahankan kompatibilitas hybrid dengan backend FastAPI opsional.

---

## 2. Arsitektur Sistem & Perbandingan Transformasi

| Komponen Sistem | Arsitektur Lama (Hybrid Client-Server) | Arsitektur Baru (Pure Client-Side Next.js) |
| :--- | :--- | :--- |
| **Framework & Runtime** | Next.js + Python FastAPI (Port 8000) | **Next.js 14 App Router + Pure TypeScript** |
| **Deployment Target** | Multi-host (Vercel + Render/HuggingFace) | **GitHub Pages (Static HTML/JS/CSS, 100% Statis)** |
| **Konfigurasi Build** | Default serverful / dynamic SSR | **`next.config.mjs` dengan `output: 'export'`** |
| **Integrasi API Cuaca** | Reverse proxy backend FastAPI | **Direct Browser Fetching (`src/lib/apiFetcher.ts`)** |
| **Physics Computation** | Skrip Python (`physics_engine.py`) | **TypeScript Module (`src/lib/physicsEngine.ts`)** |
| **Model ML & Kalibrasi** | Model Python XGBoost/LightGBM | **Two-Stage Calibrated Ensemble (`src/lib/ensembleMlEngine.ts`)** |
| **Visualisasi 3D** | Standalone Three.js Canvas | **Interactive 3D Prosedural Three.js (`src/components/Solar3DView.tsx`)** |
| **Explainable AI (XAI)** | SHAP/LIME server-side | **Dynamic Analytic Feature Attribution (`src/lib/xaiEngine.ts`)** |
| **Kebijakan Hilirisasi** | Database query server | **Dynamic Regional Policy Engine (`src/lib/policyEngine.ts`)** |
| **Otomatisasi CI/CD** | Manual deploy | **GitHub Actions CI/CD (`.github/workflows/deploy-pages.yml`)** |

---

## 3. Struktur Repositori Terpadu

```text
satria-pv/
├── .github/
│   └── workflows/
│       └── deploy-pages.yml             # Alur kerja GitHub Actions CI/CD untuk GitHub Pages
├── frontend/                            # Repositori Aplikasi Utama Next.js 14
│   ├── public/
│   │   ├── workers/
│   │   │   └── ml-worker.js             # Web Worker fallback komputasi background
│   │   └── favicon.ico
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx               # Root Layout dengan tema & font
│   │   │   ├── page.tsx                 # Mission Control Dashboard Utama (5 Tahap)
│   │   │   └── globals.css              # Styling Tailwind CSS
│   │   ├── components/
│   │   │   ├── AnalysisSidebar.tsx      # Sidebar navigasi alur kerja (Sticky)
│   │   │   ├── MapPicker.tsx            # Peta geospasial Leaflet interaktif
│   │   │   ├── MultiSourceDataView.tsx  # Grid data multi-sumber tabular & ekspor CSV
│   │   │   ├── MultiSourceChartsView.tsx# Grafik telemetri multi-parameter (Dual Y-Axis)
│   │   │   ├── LiveTraining.tsx         # Indikator live training ensemble & kurva loss
│   │   │   ├── Solar3DView.tsx          # Visualizer 3D tumpukan lapisan SHJ (Three.js)
│   │   │   ├── EnergyYieldCard.tsx      # Kartu metrik Specific Energy Yield & komparasi
│   │   │   ├── XaiDashboard.tsx         # Dashboard transparansi atribusi SHAP & LIME
│   │   │   ├── PolicyPanel.tsx          # Rekomendasi kebijakan hilirisasi silika regional
│   │   │   └── ThemeToggle.tsx          # Pengalih tema gelap/terang
│   │   ├── lib/
│   │   │   ├── apiFetcher.ts            # Client API cuaca langsung (NASA, Open-Meteo, BMKG)
│   │   │   ├── physicsEngine.ts         # Model Termal Faiman & Koreksi Kivambe et al. 2025
│   │   │   ├── ensembleMlEngine.ts      # Two-Stage Calibrated Ensemble ML Engine
│   │   │   ├── xaiEngine.ts             # Algoritma atribusi fitur SHAP/LIME
│   │   │   └── policyEngine.ts          # Mesin perumus kebijakan silika Kepmen 296K/2023
│   │   ├── services/
│   │   │   └── api.ts                   # Abstraksi service client terpadu
│   │   ├── context/
│   │   │   └── ThemeContext.tsx         # Penyedia konteks tema aplikasi
│   │   └── types/
│   │       └── index.ts                 # Kontrak tipe TypeScript antarmuka data
│   ├── next.config.mjs                  # Konfigurasi Next.js Static Export
│   ├── package.json                     # Konfigurasi paket & dependensi
│   ├── tailwind.config.js               # Konfigurasi utility styling Tailwind
│   └── tsconfig.json                    # Konfigurasi TypeScript Next.js
├── backend/                             # Dokumen riset pendukung & notebook pembuktian
│   └── notebooks/
│       ├── 01_data_api_exploration.ipynb
│       ├── 02_model_training_optuna.ipynb
│       └── 03_xai_shap_lime.ipynb
├── Master Plan.md                       # Dokumen Rencana Implementasi Master (File Ini)
└── README.md                            # Dokumentasi ringkas proyek
```

---

## 4. Landasan Matematika & Formulasi Fisis Terintegrasi

### 4.1 Model Termal Faiman
Temperatur operasional modul sel surya ($T_m$) dihitung secara dinamis berbasis temperatur ambien ($T_a$), radiasi surya pada bidang modul ($G_{\text{POA}}$), dan kecepatan angin lokal ($v$):
$$T_m = T_a + \frac{G_{\text{POA}}}{U_0 + U_1 \cdot v}$$
Parameter empiris silikon tropis:
* $U_0 = 25,00 \text{ W/m}^2\text{K}$ (koefisien transfer panas konduksi/radiasi struktur modul)
* $U_1 = 6,80 \text{ Ws/m}^3\text{K}$ (koefisien pendinginan konvektif angin)

### 4.2 Respon Termal & Efisiensi Operasional SHJ (Kivambe et al., 2025)
Sel surya Silicon Heterojunction (SHJ) memiliki keunggulan koefisien temperatur daya rated ($\gamma_{Pmax} = -0,26\%/^\circ\text{C}$), jauh lebih unggul dibandingkan silikon c-Si konvensional ($-0,38\%/^\circ\text{C}$):
$$\eta_{PV} = \eta_{\text{STC}} \cdot \left[ 1 + \gamma_{Pmax} \cdot (T_m - 25^\circ\text{C}) \right]$$
* Efisiensi standar nominal: $\eta_{\text{STC}} \approx 18,48\% - 18,50\%$

### 4.3 Proyeksi Specific Energy Yield & Energi Terselamatkan (*Saved Energy*)
Output energi listrik tahunan ($EY_{\text{annual}}$) dinyatakan dalam dua metrik standar industri:
1. **$kWh/m^2/\text{tahun}$**: Energi per luas bidang panel surya:
   $$EY_{\text{annual}} (kWh/m^2) = \sum_{t=1}^{8760} \left( \frac{G_{\text{POA},t}}{1000} \cdot \eta_{PV,t} \cdot \eta_{\text{BOS}} \cdot (1 - \text{PLR} \cdot t_{\text{year}}) \right)$$
2. **$kWh/kWp/\text{tahun}$**: Output energi spesifik terhadap kapasitas daya puncak terpasang:
   $$EY_{\text{annual}} (kWh/kWp) = \frac{EY_{\text{annual}} (kWh/m^2)}{\eta_{\text{STC}}}$$
3. **Performance Ratio Terkoreksi Suhu ($PR_T$):**
   $$PR_T = \frac{\sum P_{\text{actual}}}{\sum P_{\text{STC}}} \times 100\% \approx 82,0\% - 85,0\%$$
4. **Energi Terselamatkan (*Saved Energy*):**
   $$\Delta E_{\text{saved}} = EY_{\text{prescribed (SHJ)}} - EY_{\text{unadapted (Baseline c-Si)}}$$

### 4.4 Rekayasa Heterostruktur Anti-UVID & Penghematan Material Kritis
* **Lapisan Trilayer TCO ITO/ZnO/ITO (70 nm)**:
  Total ketebalan 70 nm menjamin transparansi optik dan konduktivitas maksimum.
* **Buffer Layer ZnO Adaptif (8–14 nm)**:
  Pada wilayah indeks UV-B ekstrem (NTT, pesisir pantai), ketebalan ZnO ditingkatkan menjadi 12–14 nm untuk menyerap radiasi UV-B destruktif berenergi tinggi, menahan pemutusan ikatan passivasi $\text{Si–H}$ pada antarmuka $i\text{-a-Si:H}/c\text{-Si}$.
* **Penghematan Indium**: Substitusi sebagian ITO oleh ZnO menghemat konsumsi material kritis Indium hingga **14%**.
* **Doping Boron Emiter $p\text{-nc-Si:H}$**: Diatur pada rentang $1,8\% - 2,2\%$ guna menekan migrasi atom hidrogen tak terikat (*Non-Bonded Hydrogen*, NBH).

---

## 5. Metodologi Two-Stage Calibrated Ensemble Machine Learning

Untuk menghasilkan preskripsi yang akurat tanpa bias satelit:

### Tahap 1: Multi-Model Stacking
Mengombinasikan prediksi sub-model terlatih dari dua sumber data cuaca global:
* **Sub-Model A (NASA POWER Focus)**: Spesialisasi pada pola historis radiasi UV-B, variasi makro-termal, dan *Solar Zenith Angle* (SZA) ($w_A = 0,55$).
* **Sub-Model B (Open-Meteo Focus)**: Spesialisasi pada fluktuasi cepat mikroklimat: kelembapan relatif ($RH$), kecepatan angin ($v$), dan tutupan awan ($w_B = 0,45$).
$$\hat{Y}_{\text{ensemble}} = 0,55 \cdot \hat{Y}_{\text{NASA}} + 0,45 \cdot \hat{Y}_{\text{Meteo}}$$

### Tahap 2: Site-Adaptation & Kalibrasi In-Situ BMKG
Merujuk metodologi *site-adaptation* (Narvaez et al., 2021; Sultana & Tsutsumida, 2025):
$$\hat{Y}_{\text{final}} = \alpha \cdot \hat{Y}_{\text{ensemble}} + \beta \cdot (Y_{\text{BMKG}} - \hat{Y}_{\text{ensemble}})$$
Site-adaptation meningkatkan akurasi korelasi ($R^2 > 0,95$), mereduksi $RMSE < 0,025$, dan menurunkan bias estimasi lokal hingga $38\%$.

---

## 6. Spesifikasi Modul Komputasi Pure TypeScript (`src/lib/`)

### 6.1 `src/lib/physicsEngine.ts`
Menyediakan kalkulasi termal Faiman, respon efisiensi Kivambe et al. 2025, proyeksi energi tahunan dan periodik ($kWh/m^2$ dan $kWh/kWp$), kalkulasi rugi termal, degradasi Arrhenius, dan distribusi energi bulanan.

### 6.2 `src/lib/apiFetcher.ts`
Menyediakan penarikan data cuaca langsung di browser:
* REST API Open-Meteo Historical Archive (CORS terbuka).
* REST API NASA POWER Temporal Point (CORS terbuka).
* Resolver stasiun pengamatan BMKG lokal dan fallback dataset in-situ Indonesia.
* Penanganan graceful offline fallback saat jaringan terputus.

### 6.3 `src/lib/ensembleMlEngine.ts`
Menyediakan inferensi Two-Stage Calibrated Ensemble berbasis TypeScript murni:
* Simulasi/inferensi pembobotan ensemble NASA ($w_A = 0,55$) dan Open-Meteo ($w_B = 0,45$).
* Kalibrasi site-adaptation BMKG.
* Perumusan resep material heterostruktur preskriptif (ITO/ZnO/ITO, ZnO buffer, Boron doping, estimasi PLR).
* Penghasil kurva penurunan galat fungsi objektif (*loss history*) untuk antarmuka live training.

### 6.4 `src/lib/xaiEngine.ts`
Menghitung kontribusi fitur atmosferik ($GHI, UV\text{-}B, T_m, RH, v$) terhadap keputusan preskripsi menggunakan pendekatan matematis aproksimasi SHAP (Shapley values) dan LIME (Linear Interpretable Explanations).

### 6.5 `src/lib/policyEngine.ts`
Memetakan koordinat ke wilayah cadangan pasir kuarsa nasional berdasarkan Kepmen ESDM No. 296.K/MB.01/MEM/B/2023, menghasilkan rekomendasi rantai pasok industri silikon fotovoltik, dan memproyeksikan pengali nilai tambah ekonomi (25x).

---

## 7. Visualisasi 3D Interaktif Prosedural (`src/components/Solar3DView.tsx`)

Visualisasi heterostruktur lapisan SHJ dirender menggunakan Three.js dengan kapabilitas:
* **Penskalaan Ketebalan Dinamis**: Menyesuaikan ketebalan lapisan ITO dan buffer layer ZnO secara prosedural berdasarkan hasil preskripsi rekayasa.
* **Fitur Tampilan Interaktif**:
  * *Exploded View*: Memisahkan lapisan secara vertikal untuk inspeksi mendalam antarmuka.
  * *X-Ray / Semitransparan Mode*: Memvisualisasikan jalur penetrasi foton spektrum UV dan cahaya tampak.
  * *Rotasi Otomatis & Orbit Kontrol*: Navigasi 360° dengan mouse/touch.
  * *Inspector Panel*: Menampilkan rincian fisis, material, fungsi, dan ketebalan riil (nm/µm) lapisan yang dipilih.

---

## 8. Alur Kerja Dashboard Antarmuka (5-Step Mission Control)

1. **Step 1: Pilih Lokasi**: Peta Leaflet interaktif dengan pin koordinat dinamis, penelusuran desa/kecamatan BMKG ADM4, dan preset stasiun iklim utama Indonesia.
2. **Step 2: Dataset Spasial**: Tampilan data multi-sumber tabular (Open-Meteo, NASA POWER, BMKG), dilengkapi filter parameter, paginasi, dan tombol ekspor CSV.
3. **Step 3: Model Training**: Konfigurasi iterasi Optuna, animasi visualisasi pelatihan ensemble, metrik evaluasi ($R^2$, MAE, RMSE), dan kurva penurunan galat.
4. **Step 4: Visualisasi Grafik**: Grafik interaktif Recharts dengan *Dual Y-Axis*, sinkronisasi pemilihan sumber data, selector parameter, dan pilihan bentuk kurva (Garis/Area/Batang).
5. **Step 5: Hasil Preskriptif**:
   * *Model Rekayasa SHJ (3D)*: Rendering 3D heterostruktur interaktif.
   * *Proyeksi Energi Terbarukan*: Kartu metrik produksi energi tahunan ($kWh/m^2$ & $kWh/kWp$), $PR_T$, penghematan energi, dan diagram bulanan.
   * *Explainable AI & Hilirisasi*: Panel SHAP/LIME dan rekomendasi hilirisasi silika Kepmen ESDM 296K/2023.

---

## 9. Konfigurasi CI/CD & Deployment GitHub Pages

Aplikasi ini dikompilasi secara otomatis menjadi artefak statis HTML/JS/CSS dan dipublikasikan ke GitHub Pages setiap ada `push` ke branch `main`.

### Konfigurasi Next.js (`frontend/next.config.mjs`):
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  basePath: process.env.GITHUB_ACTIONS === 'true' ? '/satriapv' : '',
  trailingSlash: true,
};

export default nextConfig;
```

### Alur Kerja GitHub Actions (`.github/workflows/deploy-pages.yml`):
* Menyiapkan Node.js 22.
* Menjalankan `npm ci` di direktori `frontend`.
* Menjalankan `npm run build` yang menghasilkan folder statis `frontend/out`.
* Menambahkan file `.nojekyll` untuk mencegah pengabaian direktori internal Next.js `_next/`.
* Mengunggah artefak dan mempublikasikan ke lingkungan GitHub Pages secara aman via `actions/deploy-pages@v4`.
