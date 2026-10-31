export interface LocationInfo {
  latitude: number;
  longitude: number;
  region_name: string;
}

export interface SpatialTemporalSummary {
  avg_uvb_radiation: number; // kJ/m2 or normalized
  avg_module_temp: number;   // °C
  avg_humidity: number;      // %
}

export interface TrainingMetrics {
  model_name: string;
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

export interface ChartDataPoint {
  timestamp: string;
  GHI: number;
  Ta: number;
  Tm_Faiman: number;
  UV_B: number;
  RH: number;
  Degradation_Rate_k: number;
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

