"""
SATRIA-PV: Policy Recommendation Engine
Pemeta Kebijakan Hilirisasi Silika Regional Dinamis terintegrasi Kepmen ESDM No. 296.K/2023,
RPJMN 2025-2029, serta pemetaan indikator Sustainable Development Goals (SDGs 7, 9, 12, 13).
"""

from typing import Any, Dict, List


class PolicyEngine:
    """Mesin perumus rekomendasi hilirisasi silika, rantai pasok manufaktur, dan dampak SDGs."""

    def generate_recommendation(
        self,
        lat: float,
        lon: float,
        region_name: str,
        avg_uvb: float,
        avg_tm: float,
        prescribed_zno_nm: int,
        indium_saving_pct: float = 14.0,
        target_pce_pct: float = 18.48,
        saved_energy_kwh_m2: float = 0.0,
        year_25_retention_gain_pct: float = 0.0,
    ) -> Dict[str, Any]:
        """Menghasilkan rekomendasi kebijakan hilirisasi dinamis dan pemetaan SDGs."""
        if lon > 118.0 and lat < -7.0:
            supply_source = "Cadangan Silika Wilayah Sulawesi / Nusa Tenggara"
            strategic_action = (
                f"Direkomendasikan penggelaran modul SHJ Grade-A dengan penambahan ketebalan "
                f"protective buffer layer ZnO ({prescribed_zno_nm} nm) untuk PLTS Terpusat skala besar di NTT "
                f"guna menahan paparan radiasi UV-B ekstrem dan siklus kekeringan monsun."
            )
        elif 105.0 <= lon <= 116.0 and -9.0 <= lat <= -5.5:
            supply_source = "Cadangan Silika Jawa (Tuban & Rembang 175,9 Juta Ton)"
            strategic_action = (
                f"Direkomendasikan penguatan integrasi klaster industri kaca fotovoltaik dan "
                f"fasilitas pemurnian Metallurgical Grade Silicon (MGS) ke Solar Grade Silicon (SoG-Si 9N) "
                f"di koridor pantai utara Jawa guna menyuplai kebutuhan PLTS atap perkotaan dan manufaktur SHJ."
            )
        elif 108.0 <= lon <= 119.0 and -5.0 <= lat <= 4.5:
            supply_source = "Koridor Pasir Kuarsa Kutai & Penyangga IKN Kalimantan Timur"
            strategic_action = (
                f"Direkomendasikan alokasi bahan baku silika lokal kemurnian tinggi (>99,2% SiO2) "
                f"untuk menyokong perakitan modul sel surya tangguh iklim tropis basah di Kawasan Inti IKN "
                f"dengan arsitektur anti-kelembapan tinggi (damp-heat mitigation)."
            )
        elif lon < 105.0:
            supply_source = "Cadangan Pasir Kuarsa Tailing Timah Bangka Belitung & Sumatera"
            strategic_action = (
                f"Direkomendasikan pemanfaatan cadangan silika sekunder dari tailing penambangan "
                f"untuk substitusi bahan baku kaca surya nasional, menekan biaya logistik rantai pasok SHJ di koridor barat."
            )
        else:
            supply_source = "Cadangan Silika Wilayah Sulawesi / Nusa Tenggara"
            strategic_action = (
                f"Direkomendasikan penerapan preskripsi sel surya SHJ berlapis ZnO ({prescribed_zno_nm} nm) "
                f"pada microgrid pulau-pulau 3T (Terdepan, Terluar, Tertinggal) dengan mitigasi degradasi fototermal."
            )

        policy_framework = "Kepmen ESDM No. 296K/2023 & Prioritas Nasional 5 RPJMN 2025-2029"

        sdg_alignment: List[Dict[str, str]] = [
            {
                "sdg": "SDG 7: Energi Bersih dan Terjangkau",
                "metric": f"Target PCE {target_pce_pct}% · +{saved_energy_kwh_m2} kWh/m²",
                "contribution": f"Meningkatkan keandalan produksi energi surya di {region_name} dibanding modul konvensional.",
            },
            {
                "sdg": "SDG 9: Industri, Inovasi, dan Infrastruktur",
                "metric": "Nilai tambah hilirisasi 25x",
                "contribution": f"Menghubungkan pasokan {supply_source} dengan manufaktur sel surya SHJ berbasis AI preskriptif.",
            },
            {
                "sdg": "SDG 12: Konsumsi dan Produksi yang Bertanggung Jawab",
                "metric": f"Hemat Indium {indium_saving_pct}%",
                "contribution": f"Substitusi lapisan ZnO ({prescribed_zno_nm} nm) pada trilayer ITO/ZnO/ITO mengurangi ketergantungan mineral kritis Indium.",
            },
            {
                "sdg": "SDG 13: Penanganan Perubahan Iklim",
                "metric": f"+{year_25_retention_gain_pct}% retensi daya (25 thn)",
                "contribution": "Menyediakan desain modul fotovoltaik yang lebih tahan terhadap degradasi fototermal UVID iklim tropis.",
            },
        ]

        return {
            "silica_supply_source": supply_source,
            "policy_framework": policy_framework,
            "strategic_action": strategic_action,
            "economic_value_added_multiplier": "25x",
            "sdg_alignment": sdg_alignment,
        }
