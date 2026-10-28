export interface Site {
  name: string;
  latitude: number;
  longitude: number;
  province: string;
}

export interface PipelineRequest {
  site_name: string;
  lat?: number | null;
  lon?: number | null;
  start_date: string;
  end_date: string;
  offline_mode: boolean;
  train_models: boolean;
  n_trials: number;
}

export interface LayerStructure {
  top_contact_layer: string;
  intermediate_barrier_layer: string;
  bottom_contact_layer: string;
  total_tco_thickness_nm: number;
}

export interface MaterialArchitecture {
  tco_stack_type: string;
  layer_structure_nm: LayerStructure;
  p_type_emitter_boron_doping_percent: number;
  indium_consumption_savings_percent: number;
}

export interface UnmitigatedPredictions {
  predicted_annual_plr_percent: number;
  predicted_operating_pce_percent: number;
  annual_energy_yield_retention_10yr_percent: number;
}

export interface MitigatedPerformance {
  target_mitigated_plr_percent: number;
  target_stabilized_pce_percent: number;
  annual_energy_yield_retention_10yr_percent: number;
  net_efficiency_gain_10yr_percent: number;
}

export interface SiteMetadata {
  location_name: string;
  latitude: number;
  longitude: number;
  stress_classification: "High Tropical Stress" | "Moderate Tropical Stress" | "Mild Tropical Stress";
}

export interface NationalPolicyAlignment {
  critical_mineral_regulation?: string;
  national_development_plan?: string;
  silica_value_addition?: string;
  sdgs_alignment?: {
    SDG_7?: string;
    SDG_9?: string;
    SDG_12?: string;
    SDG_13?: string;
  };
}

export interface Prescription {
  site_metadata: SiteMetadata;
  national_policy_alignment?: NationalPolicyAlignment;
  unmitigated_predictions: UnmitigatedPredictions;
  prescribed_material_architecture: MaterialArchitecture;
  mitigated_target_performance: MitigatedPerformance;
  scientific_rationale: string;
  xai_verification: Record<string, unknown>;
}

export interface ModelMetrics {
  r2: number;
  mae: number;
  rmse: number;
}

export interface ChartPoint {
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
  mean_ghi: number;
  peak_ghi: number;
  mean_ta: number;
  mean_uvb: number;
  reliability_score: string;
  status: string;
}

export interface TrainingTelemetry {
  algorithm_ensemble: string[];
  hyperparameter_sampler: string;
  cv_split_strategy: string;
  cross_validation_rmse: number;
  r2_score: number;
  training_time_seconds: number;
  epochs_or_trials: number;
  status: string;
}

export interface AnalysisResult {
  prescription: Prescription;
  metrics: Record<string, ModelMetrics>;
  chart_data: ChartPoint[];
  comparison_sources?: Record<string, ComparisonSource>;
  training_telemetry?: TrainingTelemetry;
  run_timestamp: string;
}
