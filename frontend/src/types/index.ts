export interface LocationInfo {
  latitude: number;
  longitude: number;
  region_name: string;
}

export interface SpatialTemporalSummary {
  avg_uvb_radiation: number; // kJ/m2 or normalized
  avg_uvb_radiation_wm2?: number;
  avg_ambient_temp_c?: number;
  avg_module_temp: number;   // °C
  avg_module_temp_c?: number;
  avg_humidity: number;      // %
  avg_humidity_percent?: number;
}

export interface TrainingMetrics {
  model_name: string;
  model_architecture?: string;
  ensemble_weights?: {
    nasa_submodel_wA?: number;
    openmeteo_submodel_wB?: number;
    [key: string]: number | undefined;
  };
  bmkg_site_adaptation_status?: string;
  r2_score: number | null;
  mae: number;
  rmse: number;
  loss_history: number[];
}

export interface PrescriptiveMaterialRecipe {
  tco_structure: string;
  total_tco_thickness_nm: number;
  zno_buffer_thickness_nm: number;
  p_emitter_boron_doping_percent: number;
  target_pce_percent: number;
  estimated_plr_percent_per_year: number;
  indium_saving_percent: number;
}

export interface XAIFeature {
  feature: string;
  impact_score: number;
}

export interface LIMERule {
  feature: string;
  weight: number;
}

export interface XAIExplanation {
  top_shap_features: XAIFeature[];
  lime_explanation: LIMERule[];
}

export interface DynamicPolicyRecommendation {
  silica_supply_source: string;
  policy_framework: string;
  strategic_action: string;
  economic_value_added_multiplier: string;
}

export interface EnergyYieldPrediction {
  annual_energy_yield_kwh_m2: number;
  baseline_unadapted_yield_kwh_m2: number;
  saved_energy_via_prescription_kwh_m2: number;
  annual_energy_yield_kwh_kwp?: number;
  baseline_unadapted_yield_kwh_kwp?: number;
  saved_energy_via_prescription_kwh_kwp?: number;
  total_energy_yield_kwh_m2?: number;
  total_energy_yield_kwh_kwp?: number;
  period_days?: number;
  period_months?: number;
  months_in_data?: number[];
  performance_ratio_pr_percent: number;
  thermal_derating_loss_percent: number;
  reference_citation?: string;
  monthly_yield_breakdown_kwh_m2: number[];
}

export interface ChartDataPoint {
  timestamp: string;
  GHI: number;
  Ta: number;
  Tm_Faiman: number;
  UV_B: number;
  RH: number;
  Degradation_Rate_k: number;
  Actual_PLR?: number | null;
  Predicted_PLR?: number | null;
  Residual_Error?: number | null;
}

export interface ComparisonSource {
  source_name: string;
  resolution: string;
  mean_uvb: number;
  mean_tm: number;
  status: string;
}

export interface AnalysisResponse {
  location_info: LocationInfo;
  spatial_temporal_summary: SpatialTemporalSummary;
  training_metrics: TrainingMetrics;
  prescriptive_material_recipe: PrescriptiveMaterialRecipe;
  energy_yield_prediction?: EnergyYieldPrediction;
  xai_explanation: XAIExplanation;
  dynamic_policy_recommendation: DynamicPolicyRecommendation;
  chart_data?: ChartDataPoint[];
  comparison_sources?: Record<string, ComparisonSource>;
}

export interface PresetSite {
  name: string;
  latitude: number;
  longitude: number;
  region_name: string;
  silica_region?: string;
  climate_profile?: string;
}
