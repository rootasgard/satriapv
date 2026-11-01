/**
 * SATRIA-PV: Physics Engine & Solar Heterojunction (SHJ) Modeling
 * Mengimplementasikan Model Termal Faiman dan Model Kivambe et al. (2025)
 * untuk modul sel surya Silicon Heterojunction di iklim tropis Indonesia.
 */

export interface FaimanParameters {
  u0: number; // Koefisien transfer panas konstan (W/m²K), default 25.0
  u1: number; // Koefisien pendinginan konvektif angin (Ws/m³K), default 6.8
}

export interface SHJMaterialParameters {
  etaSTC: number;           // Efisiensi pada kondisi standar STC (desimal, cth: 0.185 untuk 18.5%)
  gammaPmax: number;        // Koefisien temperatur daya rated (%/°C, cth: -0.0026 untuk -0.26%/°C)
  plrPrescribed: number;    // Power Loss Rate terpreskripsi (%/tahun, cth: 0.0053 untuk 0.53%/tahun)
  plrBaseline: number;      // Power Loss Rate modul konvensional (%/tahun, cth: 0.0135 untuk 1.35%/tahun)
  bosEfficiency: number;    // Balance of System efficiency (0.85)
}

export interface PhysicsComputationInput {
  ambientTempC: number;     // Temperatur ambien Ta (°C)
  irradianceGpoa: number;   // Plane of Array Irradiance / GHI (W/m²)
  windSpeedMs: number;      // Kecepatan angin v (m/s)
  uvbRadiationWm2?: number; // Dosis UV-B (W/m² atau indeks)
  relativeHumidity?: number;// Kelembapan relatif (%)
  isPrescribed?: boolean;   // Apakah menggunakan resep lapisan SHJ adaptif
}

export interface PhysicsOutput {
  moduleTempC: number;
  temperatureDeltaC: number;
  operationalEfficiencyPercent: number;
  annualEnergyYieldKwhM2: number;
  baselineEnergyYieldKwhM2: number;
  savedEnergyKwhM2: number;
  annualEnergyYieldKwhKwp: number;
  baselineEnergyYieldKwhKwp: number;
  savedEnergyKwhKwp: number;
  performanceRatioPercent: number;
  thermalDeratingLossPercent: number;
  degradationRateK: number;
  referenceCitation: string;
}

export interface MonthlyYieldBreakdown {
  month: number;
  year?: number;
  monthKey: string;
  monthName: string;
  monthLabel: string;
  yieldKwhM2: number;
  yieldKwhKwp: number;
  baselineKwhM2: number;
}

// Nilai standar parameter fisika berdasarkan Kivambe et al. (2025) & Faiman (2008)
export const DEFAULT_FAIMAN_PARAMS: FaimanParameters = {
  u0: 25.0,
  u1: 6.8,
};

export const DEFAULT_SHJ_PARAMS: SHJMaterialParameters = {
  etaSTC: 0.185,            // 18.5% STC Efficiency
  gammaPmax: -0.0026,       // -0.26%/°C (Kivambe et al. 2025)
  plrPrescribed: 0.0053,    // 0.53%/tahun dengan proteksi buffer ZnO
  plrBaseline: 0.0135,      // 1.35%/tahun modul c-Si konvensional tanpa buffer adaptif
  bosEfficiency: 0.85,
};

/**
 * Menghitung temperatur modul sel surya (Tm) menggunakan Model Termal Faiman
 * Formula: Tm = Ta + GPOA / (U0 + U1 * v)
 */
export function computeFaimanModuleTemperature(
  ambientTempC: number,
  irradianceGpoa: number,
  windSpeedMs: number,
  params: FaimanParameters = DEFAULT_FAIMAN_PARAMS
): number {
  const safeWind = Math.max(0, windSpeedMs);
  const denominator = params.u0 + params.u1 * safeWind;
  if (denominator <= 0) return ambientTempC;
  return ambientTempC + irradianceGpoa / denominator;
}

/**
 * Menghitung efisiensi operasional sel surya terkoreksi temperatur (Kivambe et al. 2025)
 * Formula: eta_PV = eta_STC * [1 + gamma_Pmax * (Tm - 25°C)]
 */
export function computeCorrectedEfficiency(
  moduleTempC: number,
  params: SHJMaterialParameters = DEFAULT_SHJ_PARAMS
): number {
  const deltaT = moduleTempC - 25.0;
  const efficiency = params.etaSTC * (1 + params.gammaPmax * deltaT);
  return Math.max(0.01, efficiency);
}

/**
 * Menghitung laju kinetika degradasi Arrhenius untuk passivasi ikatan Si-H
 * Formula: k = A * exp(-Ea / (kB * T))
 * di mana Ea ~ 0.35 eV untuk pemutusan ikatan passivasi i-a-Si:H akibat UVID
 */
export function computeArrheniusDegradationRate(moduleTempC: number): number {
  const kB = 8.617333262145e-5; // Konstanta Boltzmann dalam eV/K
  const Ea = 0.35;              // Energi aktivasi UVID passivasi Si-H (eV)
  const A = 1.2e-3;             // Faktor frekuensi pre-eksponensial
  const tempK = Math.max(200, moduleTempC + 273.15);
  return A * Math.exp(-Ea / (kB * tempK));
}

/**
 * Eksekusi komputasi fisis komprehensif SHJ & proyeksi energi (Kivambe et al. 2025)
 */
export function computeSHJPhysics(
  ambientTempC: number,
  irradianceGpoa: number,
  windSpeedMs: number,
  isPrescribed: boolean = true,
  shjParams: SHJMaterialParameters = DEFAULT_SHJ_PARAMS,
  faimanParams: FaimanParameters = DEFAULT_FAIMAN_PARAMS
): PhysicsOutput {
  // 1. Model Termal Faiman
  const moduleTempC = computeFaimanModuleTemperature(ambientTempC, irradianceGpoa, windSpeedMs, faimanParams);
  const tempDelta = moduleTempC - 25.0;

  // 2. Efisiensi Terkoreksi Suhu (Kivambe et al., 2025)
  const etaPV = computeCorrectedEfficiency(moduleTempC, shjParams);

  // 3. Performance Ratio Terkoreksi Suhu (PR_T)
  const performanceRatioPercent = Math.min(99.0, Math.max(50.0, (etaPV / shjParams.etaSTC) * 100));

  // 4. Rugi-rugi Thermal Derating (%)
  const thermalDeratingLossPercent = Math.max(0, -shjParams.gammaPmax * Math.max(0, tempDelta) * 100);

  // 5. Laju Kinetika Arrhenius
  const degradationRateK = computeArrheniusDegradationRate(moduleTempC);

  // 6. Proyeksi Specific Energy Yield Tahunan (kWh/m² & kWh/kWp)
  // Rata-rata jam puncak matahari tropis (Peak Sun Hours / PSH): ~4.5 - 5.5 jam/hari
  // Equivalent full-load hours = (irradianceGpoa / 1000) * 8760
  const plrRate = isPrescribed ? shjParams.plrPrescribed : shjParams.plrBaseline;
  
  // Baseline c-Si unadapted memiliki koefisien termal lebih buruk (-0.38%/°C) dan tanpa mitigasi UVID
  const baselineGammaPmax = -0.0038;
  const baselineEta = Math.max(0.01, 0.176 * (1 + baselineGammaPmax * tempDelta));

  // Kalkulasi kWh/m² tahunan
  const annualEnergyYieldKwhM2 = (irradianceGpoa / 1000) * 8760 * etaPV * shjParams.bosEfficiency * (1 - plrRate);
  const baselineEnergyYieldKwhM2 = (irradianceGpoa / 1000) * 8760 * baselineEta * shjParams.bosEfficiency * (1 - shjParams.plrBaseline);
  const savedEnergyKwhM2 = Math.max(0, annualEnergyYieldKwhM2 - baselineEnergyYieldKwhM2);

  // Kalkulasi kWh/kWp tahunan (berbasis kapasitas nominal STC)
  const annualEnergyYieldKwhKwp = annualEnergyYieldKwhM2 / shjParams.etaSTC;
  const baselineEnergyYieldKwhKwp = baselineEnergyYieldKwhM2 / 0.176;
  const savedEnergyKwhKwp = Math.max(0, annualEnergyYieldKwhKwp - baselineEnergyYieldKwhKwp);

  return {
    moduleTempC: Number(moduleTempC.toFixed(2)),
    temperatureDeltaC: Number(tempDelta.toFixed(2)),
    operationalEfficiencyPercent: Number((etaPV * 100).toFixed(2)),
    annualEnergyYieldKwhM2: Number(annualEnergyYieldKwhM2.toFixed(2)),
    baselineEnergyYieldKwhM2: Number(baselineEnergyYieldKwhM2.toFixed(2)),
    savedEnergyKwhM2: Number(savedEnergyKwhM2.toFixed(2)),
    annualEnergyYieldKwhKwp: Number(annualEnergyYieldKwhKwp.toFixed(1)),
    baselineEnergyYieldKwhKwp: Number(baselineEnergyYieldKwhKwp.toFixed(1)),
    savedEnergyKwhKwp: Number(savedEnergyKwhKwp.toFixed(1)),
    performanceRatioPercent: Number(performanceRatioPercent.toFixed(1)),
    thermalDeratingLossPercent: Number(thermalDeratingLossPercent.toFixed(2)),
    degradationRateK: Number(degradationRateK.toFixed(8)),
    referenceCitation: "Kivambe et al. (2025) & Faiman Thermal Model",
  };
}

/**
 * Menghasilkan rincian distribusi energi bulanan sesuai durasi periode aktual (misal 12 bulan, 24 bulan, dll.)
 * berbasis profil musiman kepulauan Indonesia.
 */
export function computeMonthlyEnergyBreakdown(
  annualYieldKwhM2: number,
  baselineYieldKwhM2: number,
  etaSTC: number = DEFAULT_SHJ_PARAMS.etaSTC,
  startDateStr?: string,
  endDateStr?: string
): MonthlyYieldBreakdown[] {
  const monthNames = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];
  const monthShortNames = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des"
  ];

  // Bobot musiman insolasi surya Indonesia (puncak saat musim kemarau Juli - September)
  const seasonWeights = [
    0.077, 0.073, 0.081, 0.084, 0.091, 0.089,
    0.090, 0.094, 0.092, 0.087, 0.078, 0.064
  ];

  // Jika tanggal mulai dan akhir diberikan, hitung semua bulan dalam rentang tersebut
  if (startDateStr && endDateStr) {
    const start = new Date(startDateStr);
    const end = new Date(endDateStr);
    if (!isNaN(start.getTime()) && !isNaN(end.getTime()) && end >= start) {
      const startYear = start.getFullYear();
      const startMonth = start.getMonth(); // 0-11
      const endYear = end.getFullYear();
      const endMonth = end.getMonth();     // 0-11

      const totalMonths = (endYear - startYear) * 12 + (endMonth - startMonth) + 1;
      const breakdowns: MonthlyYieldBreakdown[] = [];

      for (let i = 0; i < totalMonths; i++) {
        const absoluteMonth = startMonth + i;
        const currentYear = startYear + Math.floor(absoluteMonth / 12);
        const mIdx = absoluteMonth % 12; // 0-11
        const weight = seasonWeights[mIdx];

        const monthYieldM2 = Number((annualYieldKwhM2 * weight).toFixed(2));
        const monthBaseM2 = Number((baselineYieldKwhM2 * weight).toFixed(2));
        const monthYieldKwp = Number((monthYieldM2 / etaSTC).toFixed(1));

        const monthStr = String(mIdx + 1).padStart(2, "0");
        const monthKey = `${currentYear}-${monthStr}`;
        const yearShort = String(currentYear).slice(2);
        const monthLabel = totalMonths > 12 ? `${monthShortNames[mIdx]} '${yearShort}` : monthShortNames[mIdx];
        const monthName = totalMonths > 12 ? `${monthNames[mIdx]} ${currentYear}` : monthNames[mIdx];

        breakdowns.push({
          month: mIdx + 1,
          year: currentYear,
          monthKey,
          monthName,
          monthLabel,
          yieldKwhM2: monthYieldM2,
          yieldKwhKwp: monthYieldKwp,
          baselineKwhM2: monthBaseM2,
        });
      }

      return breakdowns;
    }
  }

  // Default jika tanpa rentang tanggal: 12 bulan standar
  return monthNames.map((name, idx) => {
    const weight = seasonWeights[idx];
    const monthYieldM2 = Number((annualYieldKwhM2 * weight).toFixed(2));
    const monthBaseM2 = Number((baselineYieldKwhM2 * weight).toFixed(2));
    const monthYieldKwp = Number((monthYieldM2 / etaSTC).toFixed(1));

    return {
      month: idx + 1,
      monthKey: `M${idx + 1}`,
      monthName: name,
      monthLabel: monthShortNames[idx],
      yieldKwhM2: monthYieldM2,
      yieldKwhKwp: monthYieldKwp,
      baselineKwhM2: monthBaseM2,
    };
  });
}

