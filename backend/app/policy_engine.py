"""
SATRIA-PV: Policy Recommendation Engine
Pemeta Kebijakan Hilirisasi Silika Regional Dinamis terintegrasi Kepmen ESDM No. 296.K/2023 dan RPJMN 2025-2029.
"""

from typing import Dict, Any


class PolicyEngine:
    """Mesin perumus rekomendasi hilirisasi silika dan rantai pasok manufaktur surya."""

    def generate_recommendation(
        self,
        lat: float,
        lon: float,
        region_name: str,
        avg_uvb: float,
        avg_tm: float,
        prescribed_zno_nm: int,
    ) -> Dict[str, Any]:
        """
        Menghasilkan rekomendasi kebijakan hilirisasi dinamis:
        - Sumber pasokan cadangan pasir silika terdekat (Jawa Tuban 175.9 Mt, Kaltim, Sulawesi/NTT, Babel).
        - Landasan regulasi (Kepmen ESDM No. 296K/2023 & RPJMN 2025-2029).
        - Tindakan strategis instalasi & perlindungan modul SHJ.
        - Faktor pengali nilai tambah ekonomi (25x multiplier).
        """
        # Deteksi klaster geografis kepulauan Indonesia
        if lon > 118.0 and lat < -7.0:
            # Wilayah Bali, NTB, NTT
            supply_source = "Cadangan Silika Wilayah Sulawesi / Nusa Tenggara"
            strategic_action = (
                f"Direkomendasikan penggelaran modul SHJ Grade-A dengan penambahan ketebalan "
                f"protective buffer layer ZnO ({prescribed_zno_nm} nm) untuk PLTS Terpusat skala besar di NTT "
                f"guna menahan paparan radiasi UV-B ekstrem dan siklus kekeringan monsun."
            )
        elif 105.0 <= lon <= 116.0 and -9.0 <= lat <= -5.5:
            # Wilayah Pulau Jawa
            supply_source = "Cadangan Silika Jawa (Tuban & Rembang 175,9 Juta Ton)"
            strategic_action = (
                f"Direkomendasikan penguatan integrasi klaster industri kaca fotovoltaik dan "
                f"fasilitas pemurnian Metallurgical Grade Silicon (MGS) ke Solar Grade Silicon (SoG-Si 9N) "
                f"di koridor pantai utara Jawa guna menyuplai kebutuhan PLTS atap perkotaan dan manufaktur SHJ."
            )
        elif 108.0 <= lon <= 119.0 and -5.0 <= lat <= 4.5:
            # Wilayah Kalimantan
            supply_source = "Koridor Pasir Kuarsa Kutai & Penyangga IKN Kalimantan Timur"
            strategic_action = (
                f"Direkomendasikan alokasi bahan baku silika lokal kemurnian tinggi (>99,2% SiO2) "
                f"untuk menyokong perakitan modul sel surya tangguh iklim tropis basah di Kawasan Inti IKN "
                f"dengan arsitektur anti-kelembapan tinggi (damp-heat mitigation)."
            )
        elif lon < 105.0:
            # Wilayah Sumatera / Bangka Belitung
            supply_source = "Cadangan Pasir Kuarsa Tailing Timah Bangka Belitung & Sumatera"
            strategic_action = (
                f"Direkomendasikan pemanfaatan cadangan silika sekunder dari tailing penambangan "
                f"untuk substitusi bahan baku kaca surya nasional, menekan biaya logistik rantai pasok SHJ di koridor barat."
            )
        else:
            # Wilayah Sulawesi, Maluku, Papua
            supply_source = "Cadangan Silika Wilayah Sulawesi / Nusa Tenggara"
            strategic_action = (
                f"Direkomendasikan penerapan preskripsi sel surya SHJ berlapis ZnO ({prescribed_zno_nm} nm) "
                f"pada microgrid pulau-pulau 3T (Terdepan, Terluar, Tertinggal) dengan mitigasi degradasi fototermal."
            )

        policy_framework = "Kepmen ESDM No. 296K/2023 & Prioritas Nasional 5 RPJMN 2025-2029"

        return {
            "silica_supply_source": supply_source,
            "policy_framework": policy_framework,
            "strategic_action": strategic_action,
            "economic_value_added_multiplier": "25x",
        }

