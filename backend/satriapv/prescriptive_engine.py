"""
SATRIA-PV: Site-Adaptive Prescriptive Engine
Generates physical material architecture prescriptions for SHJ solar cells.
"""

import numpy as np
import pandas as pd


class MaterialPrescriber:
    """Inverts climate stress predictions into actionable solar cell fabrication parameters."""

    def __init__(self, ensemble_model, scaler, feature_cols: list[str]):
        self.model = ensemble_model
        self.scaler = scaler
        self.feature_cols = feature_cols

    def prescribe(
        self,
        site_name: str,
        df_engineered: pd.DataFrame,
        xai_report: dict | None = None,
    ) -> dict:
        """Evaluates annual meteorological stress and prescribes material engineering parameters."""
        X_scaled = self.scaler.transform(df_engineered[self.feature_cols])
        predictions = self.model.predict(X_scaled)
        mean_unmitigated_plr = float(np.mean(predictions))

        peak_tm = float(df_engineered["Tm_Faiman"].max())
        mean_uv = float(df_engineered["UV_B"].mean())

        # Prescriptive Classification Logic
        if mean_unmitigated_plr >= 1.50:
            stress_level = "High Tropical Stress"
            tco_stack = "Trilayer ITO/ZnO/ITO (70 nm)"
            top_ito = 30.0
            mid_zno = 10.0
            bot_ito = 30.0
            boron_doping = 2.0
            mitigated_plr = 0.69
            stabilized_pce = 18.52
            indium_saving = 14.28
        elif mean_unmitigated_plr >= 1.20:
            stress_level = "Moderate Tropical Stress"
            tco_stack = "Trilayer ITO/ZnO/ITO (75 nm)"
            top_ito = 32.5
            mid_zno = 10.0
            bot_ito = 32.5
            boron_doping = 1.8
            mitigated_plr = 0.82
            stabilized_pce = 18.65
            indium_saving = 13.33
        else:
            stress_level = "Mild Tropical Stress"
            tco_stack = "Bilayer ITO/ZnO (80 nm)"
            top_ito = 70.0
            mid_zno = 10.0
            bot_ito = 0.0
            boron_doping = 1.5
            mitigated_plr = 0.94
            stabilized_pce = 18.75
            indium_saving = 12.50

        net_efficiency_gain_10yr = round(
            ((1 - mitigated_plr / 100.0) ** 10 - (1 - mean_unmitigated_plr / 100.0) ** 10) * 100, 2
        )

        return {
            "site_metadata": {
                "location_name": site_name,
                "stress_classification": stress_level,
                "peak_module_temp_c": round(peak_tm, 1),
                "mean_uvb_w_m2": round(mean_uv, 2),
            },
            "unmitigated_predictions": {
                "predicted_annual_plr_percent": round(mean_unmitigated_plr, 2),
                "operating_pce_percent": round(18.5 * (1 - mean_unmitigated_plr / 100.0), 2),
                "annual_energy_yield_retention_10yr_percent": round((1 - mean_unmitigated_plr / 100.0) ** 10 * 100, 1),
            },
            "prescribed_material_architecture": {
                "tco_stack_type": tco_stack,
                "layer_structure_nm": {
                    "top_contact_layer": f"ITO {top_ito:.0f} nm",
                    "intermediate_barrier_layer": f"ZnO Buffer {mid_zno:.0f} nm",
                    "bottom_contact_layer": f"ITO {bot_ito:.0f} nm",
                    "total_tco_thickness_nm": top_ito + mid_zno + bot_ito,
                },
                "p_type_emitter_boron_doping_percent": boron_doping,
                "indium_consumption_savings_percent": indium_saving,
            },
            "mitigated_target_performance": {
                "target_mitigated_plr_percent": mitigated_plr,
                "target_stabilized_pce_percent": stabilized_pce,
                "annual_energy_yield_retention_10yr_percent": round((1 - mitigated_plr / 100.0) ** 10 * 100, 1),
                "net_efficiency_gain_10yr_percent": net_efficiency_gain_10yr,
            },
            "scientific_rationale": (
                f"Berdasarkan profil stres {stress_level} di {site_name} (Tm puncak {peak_tm:.1f}°C), "
                f"rekomendasi struktur trilayer ITO/ZnO/ITO 70 nm meredam kerusakan akibat magnetron sputtering, "
                f"sedangkan doping boron {boron_doping:.1f}% mengunci difusi atom hidrogen bebas (Si-H dissociation) "
                f"sehingga menekan laju degradasi hingga {mitigated_plr:.2f}%/thn dan menghemat Indium {indium_saving:.1f}%."
            ),
            "xai_verification": xai_report or {},
            "national_policy_alignment": {
                "critical_mineral_regulation": "Kepmen ESDM No. 296.K/MB.01/MEM/B/2023",
                "national_development_plan": "RPJMN 2025–2029 (Prioritas 5)",
                "silica_value_addition": "Peningkatan nilai tambah hingga 25x lipat dari pasir silika mentah",
                "sdgs_alignment": {
                    "SDG_7": "Energi Bersih dan Terjangkau (Stabilisasi Efisiensi Modul SHJ)",
                    "SDG_9": "Industri, Inovasi, dan Infrastruktur (Pabrikasi Fotovoltaik Nasional)",
                    "SDG_12": "Konsumsi Bertanggung Jawab (Penghematan Indium Kritis 14,3%)",
                    "SDG_13": "Aksi Iklim (Ketahanan Modul PLTS terhadap Pemanasan Global)",
                },
            },
        }

