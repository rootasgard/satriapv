# PANDUAN DESAIN ANTARMUKA: SATRIA-PV
## Adaptasi Arsitektur Antarmuka NASA POWER Data Access Viewer (DAV)

Dokumen ini mendefinisikan standar visual, tata letak spasial, dan alur interaksi antarmuka pengguna untuk sistem **SATRIA-PV** (Site-Adaptive Tropical Resilient Intelligent Architecture for Photovoltaics) dengan mengadopsi struktur antarmuka instrumen ilmiah **NASA POWER Data Access Viewer (DAV)** ([https://power.larc.nasa.gov/data-access-viewer/](https://power.larc.nasa.gov/data-access-viewer/)) tanpa mengubah fungsi utama pemodelan degradasi sel surya SHJ dan hilirisasi silika nasional berdasarkan [plan.md](file:///d:/project/satria-pv/plan.md).

---

## 1. Identitas, Karakter, dan Visi Desain

* **Klasifikasi Produk:** Sistem Pendukung Keputusan Berbasis AI (AI-Driven Decision Support System) untuk Rekayasa Material Sel Surya Silicon Heterojunction (SHJ) dan Kebijakan Hilirisasi Silika Nasional di Indonesia.
* **Paradigma Visual:** *Scientific GIS Instrument & Mission-Control Console*. Antarmuka dirancang sebagai alat kerja peneliti fotovoltaik, insinyur material, dan perumus kebijakan energi, bukan halaman pemasaran produk generik.
* **Karakter Eksekusi (Dials):**
  * **ENERGY:** 2 (Fokus, tenang, presisi tinggi, berbasis data empiris terukur).
  * **RHYTHM:** 3 (Tata letak fungsional multi-panel: bilah alur kerja kiri, kanvas peta geospasial tengah, dan laci hasil analitik bawah/samping).
  * **MOTION:** 2 (Animasi bermakna pada transisi visual: rotasi interaktif Three.js 3D, kurva loss dinamis, dan pembaruan telemetri koordinat).

---

## 2. Struktur Tata Letak Global (NASA POWER DAV Architecture)

Mengikuti arsitektur antarmuka NASA POWER DAV, antarmuka SATRIA-PV dibagi menjadi 4 zona fungsional utama:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 1. AERONAUTICAL HEADER & UTILITY BAR                                                   │
│ [SATRIA-PV Logo] [Kepmen ESDM 296K/2023]  |  [Pencarian Lokasi]  |  [Status Server]   │
├─────────────────────┬──────────────────────────────────────────────────────────────────┤
│ 2. STEP-BY-STEP     │ 3. GEOSPATIAL MAP VIEWPORT (GIS CANVAS)                          │
│    WORKFLOW SIDEBAR │                                                                  │
│    (COLLAPSIBLE)    │ • Peta Interaktif Kepulauan Indonesia (Leaflet Basemap Switcher) │
│ • Step 1: Community │ • Marker Stasiun Pantauan Iklim & Titik Cadangan Silika Kuarsa   │
│ • Step 2: Temporal  │ • Crosshair Pin Drop & Telemetri Koordinat Real-Time             │
│ • Step 3: Location  │                                                                  │
│ • Step 4: Parameter ├──────────────────────────────────────────────────────────────────┤
│ • Step 5: Execute   │ 4. INTEGRATED RESULTS DRAWER / DECISION CONSOLE (MULTI-TAB)      │
│                     │ [Tab 1: Iklim Spasial] [Tab 2: Training ML] [Tab 3: 3D SHJ Model]│
│                     │ [Tab 4: Explainable AI] [Tab 5: Hilirisasi Silika 25x Multiplier]│
└─────────────────────┴──────────────────────────────────────────────────────────────────┘
```

### Zona 1: Aeronautical Header & Utility Bar
* **Branding Kiri:** Lambang SATRIA-PV dengan badge identitas regulasi resmi: `Kepmen ESDM No. 296.K/MB.01/MEM/B/2023` dan `RPJMN 2025-2029`.
* **Area Tengah:** Penampil status koordinat aktif (Latitude, Longitude, Nama Wilayah).
* **Utility Kanan:** Indikator koneksi backend FastAPI (`Port 8000`), pemilih peta dasar (*Carto Dark* / *Esri World Imagery*), dan tombol dokumentasi teknis.

### Zona 2: Bilah Alur Kerja 5 Tahap (Left Workflow Sidebar)
Mengadopsi pola tahapan berurutan (*step-by-step accordion/card workflow*) khas NASA POWER DAV:
1. **Langkah 1: Pilih Komunitas Pengguna (User Community):**
   * *Energi Terbarukan & PLTS Skala Besar* (Target mitigasi degradasi fototermal).
   * *Hilirisasi Mineral & Industri Silika* (Target integrasi rantai pasok kuarsa dan substitusi impor Indium).
   * *Riset Fisika Semikonduktor & Akademik* (Eksplorasi kinetika Arrhenius dan lapisan TCO).
2. **Langkah 2: Resolusi Temporal Iklim (Temporal Resolution):**
   * Resolusi Jam-jaman (Hourly Reanalysis ERA5 untuk fluktuasi fototermal).
   * Rata-rata Harian & Bulanan (NASA POWER Multi-Decadal Climatology).
3. **Langkah 3: Tentukan Lokasi Koordinat (Point Location):**
   * Input presisi numerik Latitude dan Longitude.
   * Seleksi cepat stasiun iklim tropis Indonesia (Kupang, Bandung, Jakarta, Surabaya, Pontianak, Balikpapan, Medan).
   * Opsi klik langsung pada kanvas peta interaktif.
4. **Langkah 4: Pilih Parameter Fisika & Iklim (Parameter Selection):**
   * Iradiansi Surya Global (GHI) dan Sudut Zenit Surya (SZA).
   * Dosis Radiasi UV-B Terintegrasi (kJ/m2).
   * Temperatur Modul Faiman (Tm) dan Temperatur Ambien (Ta).
   * Kelembapan Relatif (RH) untuk estimasi risiko *Damp Heat*.
   * Laju Kinetika Degradasi Arrhenius (k).
5. **Langkah 5: Format Keluaran & Eksekusi Analisis (Execution & Output):**
   * Format data: JSON, CSV, atau Laporan Ringkasan Eksekutif.
   * Tombol Aksi Utama: `Jalankan Analisis Preskriptif AI` dengan indikator status pemrosesan.

### Zona 3: Kanvas Peta Geospasial (Center Map Viewport)
* Kanvas peta interaktif Leaflet.js dengan batas wilayah maritim Indonesia.
* Penanda stasiun pengamatan otomatis (AWS) terkalibrasi dan lapisan overlay cadangan silika (misal: Jawa Tuban 175,9 juta ton, Kaltim, NTT).
* HUD ringkas di sudut peta menampilkan koordinat penunjuk mouse (*crosshair coordinates*) dan profil ketinggian.

### Zona 4: Laci Hasil Keputusan Terintegrasi (Analytical Results Drawer)
Panel laci multi-tab di bagian bawah atau panel samping yang menampilkan hasil komputasi secara lengkap:
* **Tab 1 (Spasial-Temporal Iklim):** Grafik deret waktu interaktif Recharts membandingkan Tm Faiman, Ta, UV-B, dan kelembapan.
* **Tab 2 (Live ML Training):** Bilah progres optimasi Bayes Optuna, metrik evaluasi model ($R^2$, MAE, RMSE), dan kurva penurunan fungsi loss.
* **Tab 3 (Model 3D Lapisan SHJ):** Visualizer prosedural WebGL Three.js tumpukan sel surya SHJ dengan penskalaan dinamis sumbu Y (ketebalan TCO ITO 70 nm, buffer ZnO 12 nm, doping boron 2.0%) dilengkapi kontrol rotasi dan *exploded view*.
* **Tab 4 (Explainable AI):** Grafik batang kontribusi fitur global SHAP dan batas aturan lokal LIME dengan verifikasi termodinamika.
* **Tab 5 (Kebijakan Hilirisasi Silika):** Narasi alokasi pasokan bahan baku regional terdekat, keselarasan RPJMN 2025-2029, faktor pengali nilai tambah ekonomi 25x, serta tombol unduh dokumen kebijakan resmi.

---

## 3. Palet Warna & Tema Visual (NASA Aerospace Theme)

Sistem warna mengombinasikan tema instrumen aeronautika gelap NASA dengan aksen spektrum surya:

| Token Desain | Kode Hex | Peran & Penggunaan |
| :--- | :--- | :--- |
| **Deep Aerospace Navy** | `#070c18` | Latar belakang kanvas utama dan dasar peta geospasial |
| **Console Slate Dark** | `#0f172a` | Latar permukaan bilah kerja samping dan panel instrumen |
| **Card Slate Medium** | `#1e293b` | Permukaan kartu input parameter, tabel, dan kotak kontrol |
| **Technical Slate Border** | `#334155` | Garis batas komponen dengan kontras tegas dan terstruktur |
| **NASA Cyan Blue** | `#0ea5e9` | Representasi sensor atmosferik, koordinat GIS, dan lapisan konduktif ITO |
| **Solar Amber Gold** | `#f59e0b` | Aksen utama foton surya, pin stasiun aktif, dan tombol eksekusi primer |
| **Silicon Wafer Emerald** | `#10b981` | Indikator stabilitas termodinamika, akurasi model, dan lapisan buffer ZnO |
| **Extreme Stress Red** | `#ef4444` | Garis aksen peringatan stres fototermal ekstrem dan ambang batas kritis |
| **Text Primary (White)** | `#f8fafc` | Teks judul dan angka metrik (rasio kontras > 14:1 terhadap kanvas) |
| **Text Muted (Silver)** | `#94a3b8` | Teks label pendukung dan deskripsi fisis (rasio kontras > 6:1) |

---

## 4. Tipografi & Representasi Data Ilmiah

* **Font Utama:** *Plus Jakarta Sans*, *Inter*, atau font sans-serif teknis yang jernih dan mudah dibaca pada berbagai ukuran layar.
* **Font Numerik & Telemetri:** *JetBrains Mono* atau font monospaced dengan fitur `font-variant-numeric: tabular-nums` untuk pembacaan koordinat derajat, ketebalan lapisan (nm), temperatur (°C), iradiansi (W/m²), dan dosis radiasi (kJ/m²).
* **Bebas Tanda Em Dash (Aturan Wajib R-02):**
  * Seluruh teks antarmuka, judul, dan dokumentasi dilarang menggunakan karakter *em dash*.
  * Gunakan tanda kurung `()`, titik dua `:`, titik `.`, atau tanda koma `,` secara natural.

---

## 5. Standar Interaktivitas & Status Antarmuka (Resilience C-4 & R-27)

Setiap modul dan komponen data wajib memiliki 3 status tampilan visual:
1. **Empty State:**
   * Tampilan awal sebelum analisis dijalankan atau ketika koordinat baru dipilih.
   * Menyajikan instruksi yang jelas: "Pilih stasiun pengamatan di peta atau masukkan koordinat untuk memulai analisis preskriptif."
2. **Loading State:**
   * Bilah progres animasi dengan teks status informatif ("Mengunduh data meteorologi", "Melatih model XGBoost dengan Optuna", "Merender tumpukan 3D").
   * Melarang penggunaan layar kosong tanpa indikator progres.
3. **Error State:**
   * Kartu peringatan berbingkai merah tegas jika server API terputus atau koordinat di luar jangkauan wilayah Indonesia.
   * Dilengkapi tombol aksi pemulihan nyata (`Coba Lagi` atau `Gunakan Mode Simulasi Offline`).

---

## 6. Kepatuhan Aksesibilitas & Standar Anti-Slop

* **Aksesibilitas Keyboard (R-32):** Seluruh tombol kontrol, tab drawer, dan opsi stasiun dapat dinavigasi dengan tombol `Tab`, diaktifkan dengan `Enter`/`Space`, dan modal/laci dapat ditutup dengan `Escape`.
* **Cincin Fokus Visual:** Setiap elemen interaktif yang menerima fokus keyboard wajib menampilkan cincin kontras `focus:ring-2 focus:ring-amber-400`.
* **Ukuran Target Sentuh (R-03):** Seluruh tombol dan kontrol navigasi memiliki ukuran tap target minimal 44 × 44 piksel agar nyaman dioperasikan pada tablet dan perangkat layar sentuh.
* **Bebas Klaim Palsu (R-36):** Seluruh angka radiasi, temperatur modul, koefisien $R^2$, dan cadangan kuarsa bersumber dari kalkulasi model fisis aktual dan data resmi ESDM, bukan angka rekayasa acak.
