/**
 * SATRIA-PV: Regional Silica Policy Engine
 * Memetakan koordinat ke potensi cadangan pasir silika dan rantai pasok industri fotovoltik nasional
 * berdasarkan Keputusan Menteri ESDM No. 296.K/MB.01/MEM/B/2023 & Prioritas Nasional 5 RPJMN 2025–2029.
 */

export interface PolicyRecommendation {
  silica_supply_source: string;
  policy_framework: string;
  strategic_action: string;
  economic_value_added_multiplier: string;
}

export function evaluateSilicaPolicy(
  latitude: number,
  longitude: number,
  annualYieldM2: number,
  annualYieldKwp: number,
  thermalLoss: number,
  regionName: string = "Indonesia"
): PolicyRecommendation {
  let supplySource = "Cadangan Pasir Kuarsa Regional Kepulauan Riau & Bangka Belitung";
  let actionContext = "";

  // Pemetaan regional Indonesia
  if (latitude < -5.5 && longitude > 115.0) {
    // Nusa Tenggara / Bali / NTT
    supplySource = "Sentra Pasir Silika & Kuarsa Indonesia Timur (Nusa Tenggara & Sulawesi Selatan)";
    actionContext = `Kawasan ${regionName} merupakan koridor prioritas radiasi tinggi dengan potensi PLTS terpusat adaptif UV-B. Modul SHJ terpreskripsi meminimalkan thermal derating hingga ${thermalLoss.toFixed(1)}% dan memaksimalkan output ${annualYieldM2.toFixed(1)} kWh/m²/tahun (${annualYieldKwp.toFixed(1)} kWh/kWp/tahun).`;
  } else if (latitude < -5.0 && longitude <= 115.0) {
    // Pulau Jawa / Madura
    supplySource = "Klaster Industri Pengolahan Silika Jawa (175,9 Juta Ton Cadangan Nasional)";
    actionContext = `Lokasi ${regionName} terhubung langsung dengan ekosistem manufaktur hilir panel surya, industri kaca fotovoltik, dan smelter metalurgi silikon di koridor industri Pulau Jawa.`;
  } else if (longitude < 105.0) {
    // Sumatera / Kepulauan Riau / Bangka Belitung
    supplySource = "Cadangan Silika High-Purity Kepulauan Riau & Bangka Belitung (Bahan Baku SoG-Si 99,9999%)";
    actionContext = `Sentra utama pemurnian pasir kuarsa mutu tinggi untuk memproduksi silikon polikristalin tingkat surya (Solar-Grade Silicon / SoG-Si) yang memasok rantai pasok wafer SHJ nasional.`;
  } else if (longitude >= 108.0 && longitude <= 118.0 && latitude >= -4.5) {
    // Kalimantan
    supplySource = "Koridor Peleburan Metalurgi Silikon (Silicon Metal) Kalimantan";
    actionContext = `Sentra pasokan bahan baku silikon metalurgi dan integrasi energi hijau PLTA/PLTS untuk pemrosesan hilirisasi silika bernilai tambah tinggi.`;
  } else if (longitude > 118.0 && longitude <= 126.0) {
    // Sulawesi
    supplySource = "Kawasan Industri Terpadu Hilirisasi Silika & Nikel Sulawesi";
    actionContext = `Pemanfaatan potensi silika lokal dalam rantai pasok industri energi baru terbarukan dan komponen sel fotovoltik berdaya tahan tropis tinggi.`;
  } else {
    // Maluku / Papua
    supplySource = "Kawasan Elektrifikasi Tersebar Indonesia Timur (Maluku & Papua)";
    actionContext = `Prioritas penyediaan modul SHJ berdaya tahan iklim tropis ekstrem untuk microgrid pulau-pulau kecil terisolasi mandiri energi.`;
  }

  return {
    silica_supply_source: supplySource,
    policy_framework: "Kepmen ESDM No. 296.K/MB.01/MEM/B/2023 & Prioritas Nasional 5 RPJMN 2025–2029",
    strategic_action: `${actionContext} Hilirisasi pasir kuarsa menjadi wafer sel surya SHJ menghasilkan lompatan nilai tambah ekonomi sebesar 25x dibanding ekspor pasir mentah.`,
    economic_value_added_multiplier: "25x",
  };
}

