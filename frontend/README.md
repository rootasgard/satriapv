# SATRIA-PV Frontend

Aplikasi dashboard web interaktif berbasis Next.js 16+ (App Router) dan TypeScript untuk visualisasi spasial iklim, pemodelan degradasi, visualizer 3D sel surya SHJ Three.js, dan perumusan kebijakan hilirisasi silika nasional di Indonesia.

## Struktur Komponen (`frontend/src/`)

* `components/MapPicker.tsx`: Peta interaktif Leaflet.js dengan penanda stasiun preset kepulauan Indonesia dan klik koordinat geospasial real-time.
* `components/WeatherCharts.tsx`: Grafik runtun waktu multi-parameter (UV-B, temperatur modul Faiman $T_m$, kelembapan relatif RH, dan iradiansi global GHI) menggunakan Recharts.
* `components/LiveTraining.tsx`: Indikator status pelatihan machine learning on-demand, progress bar kalibrasi Bayesian Optuna, metrik evaluasi ($R^2$, MAE, RMSE), dan kurva penurunan loss function.
* `components/Solar3DView.tsx`: Visualizer 3D prosedural tumpukan lapisan sel surya SHJ berbasis WebGL Three.js dengan penskalaan ketebalan dinamis sumbu Y sesuai hasil preskripsi, rotasi interaktif, dan exploded view toggle.
* `components/XaiDashboard.tsx`: Display Explainable AI memuat grafik kontribusi fitur global SHAP dan aturan batas lokal LIME dengan verifikasi triangulasi termodinamika Arrhenius.
* `components/PolicyPanel.tsx`: Panel rekomendasi kebijakan hilirisasi dinamis terintegrasi Kepmen ESDM No. 296K/2023, neraca cadangan silika regional (Tuban 175,9 juta ton, Kaltim, NTT), arahan strategis, dan faktor pengali nilai tambah ekonomi 25x.
* `services/api.ts`: Client penarik data backend FastAPI dengan fallback resiliensi offline terkalibrasi.
* `types/index.ts`: Definisi antarmuka TypeScript terstruktur.

## Menjalankan Frontend

```bash
cd frontend
npm install
npm run dev
```

Perintah development memeriksa API, lalu menjalankan backend FastAPI dari folder `backend` jika belum aktif. Backend memakai Python lokal yang tersedia di `PATH`; dependensinya perlu dipasang satu kali dengan `pip install -r backend/requirements.txt` dari root repositori. Tidak ada virtual environment Python yang dibuat di dalam proyek.

Jika Python tidak terdeteksi otomatis, set `PYTHON_EXECUTABLE` ke path interpreter lokal sebelum menjalankan `npm run dev`.

Buka peramban di `http://localhost:3000`. Hentikan frontend dan backend yang dikelola launcher dengan `Ctrl+C`.

## Build Produksi

```bash
cd frontend
npm run build
npm run start
```
