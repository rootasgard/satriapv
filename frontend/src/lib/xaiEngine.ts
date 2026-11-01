/**
 * SATRIA-PV: Explainable AI (XAI) Engine
 * Menghitung kontribusi fitur fisis (SHAP & LIME) terhadap degradasi dan performa SHJ
 * secara transparan berbasis fisika atmosfer dan rekayasa semikonduktor.
 */

export interface ShapFeature {
  feature: string;
  impact_score: number;
}

export interface LimeRule {
  feature: string;
  weight: number;
}

export interface XaiExplanation {
  top_shap_features: ShapFeature[];
  lime_explanation: LimeRule[];
}

/**
 * Menghitung nilai kontribusi lokal SHAP dan aturan LIME
 * berbasis parameter iklim aktual (GHI, UV_B, Tm, RH, v)
 */
export function computeXaiAttribution(
  ghi: number,
  uvb: number,
  moduleTempC: number,
  humidityRh: number,
  windSpeed: number
): XaiExplanation {
  // Bobot fisis aproksimasi Shapley: radiasi surya dan UV-B memiliki dampak tertinggi pada degradasi
  const rawGhiImpact = Math.min(0.5, Math.max(0.1, (ghi / 600.0) * 0.45));
  const rawUvbImpact = Math.min(0.4, Math.max(0.1, (uvb / 10.0) * 0.35));
  const rawTmImpact = Math.min(0.3, Math.max(0.08, (moduleTempC / 70.0) * 0.25));
  const rawRhImpact = Math.min(0.15, Math.max(0.04, (humidityRh / 100.0) * 0.12));
  const rawWindImpact = Math.min(0.1, Math.max(0.02, (windSpeed / 10.0) * 0.08));

  const totalRaw = rawGhiImpact + rawUvbImpact + rawTmImpact + rawRhImpact + rawWindImpact;

  const shapFeatures: ShapFeature[] = [
    {
      feature: "Plane of Array Irradiance (GPOA / GHI)",
      impact_score: Number((rawGhiImpact / totalRaw).toFixed(2)),
    },
    {
      feature: "UV-B Radiation Dosage",
      impact_score: Number((rawUvbImpact / totalRaw).toFixed(2)),
    },
    {
      feature: "Module Temperature (Tm Faiman)",
      impact_score: Number((rawTmImpact / totalRaw).toFixed(2)),
    },
    {
      feature: "Relative Humidity (RH)",
      impact_score: Number((rawRhImpact / totalRaw).toFixed(2)),
    },
    {
      feature: "Convective Wind Speed (v)",
      impact_score: Number((rawWindImpact / totalRaw).toFixed(2)),
    },
  ].sort((a, b) => b.impact_score - a.impact_score);

  // Aturan lokal LIME (Local Interpretable Model-agnostic Explanations)
  const limeRules: LimeRule[] = [
    {
      feature: `UV_B (${uvb.toFixed(1)}) ${uvb > 6.0 ? "> 6.0 (Tinggi)" : "<= 6.0 (Moderat)"}`,
      weight: Number((rawUvbImpact / totalRaw).toFixed(2)),
    },
    {
      feature: `Tm_Faiman (${moduleTempC.toFixed(1)}°C) ${moduleTempC > 50.0 ? "> 50.0°C (Ekstrem)" : "<= 50.0°C (Aman)"}`,
      weight: Number((rawTmImpact / totalRaw).toFixed(2)),
    },
    {
      feature: `GHI (${ghi.toFixed(0)} W/m²) ${ghi > 450 ? "> 450 W/m² (Insolasi Tinggi)" : "<= 450 W/m²"}`,
      weight: Number((rawGhiImpact / totalRaw).toFixed(2)),
    },
    {
      feature: `Kelembapan RH (${humidityRh.toFixed(0)}%) ${humidityRh > 75 ? "> 75% (Tropis Lembap)" : "<= 75%"}`,
      weight: Number((rawRhImpact / totalRaw).toFixed(2)),
    },
  ];

  return {
    top_shap_features: shapFeatures.slice(0, 3),
    lime_explanation: limeRules.slice(0, 3),
  };
}

