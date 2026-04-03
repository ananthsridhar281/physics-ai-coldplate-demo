export interface DesignCase {
  // Inputs
  coolant_family: 'DI_water' | 'PG25';
  plate_material: 'Cu' | 'Al';
  flow_mode: 'pressure_driven' | 'flow_driven';
  channel_width_mm: number;
  channel_height_mm: number;
  base_thickness_mm: number;
  fin_thickness_mm: number;
  active_length_mm: number;
  active_width_mm: number;
  n_channels: number;
  path_count: number;
  source_footprint_x_mm: number;
  source_footprint_y_mm: number;
  Tin_C: number;
  dP_plate_kPa: number;
  P_total_W: number;
  TIM_thickness_um: number;
  TIM_k: number;
  // Derived fluid properties
  rho: number;
  mu: number;
  k_fluid: number;
  cp: number;
  // Outputs
  flow_rate_LPM: number;
  max_velocity_m_s: number;
  R_thermal_C_per_W: number;
  Tcase_max_C: number;
  pumping_power_W: number;
  valid: boolean;
}

export interface InferenceParams {
  channel_width_mm: number;
  channel_height_mm: number;
  base_thickness_mm: number;
  fin_thickness_mm: number;
  active_length_mm: number;
  coolant: 'DI_water' | 'PG25';
  plate_material: 'Cu' | 'Al';
  Tin_C: number;
  dP_plate_kPa: number;
  P_total_W: number;
}

export interface InferenceResult {
  R_thermal_C_per_W: number;
  Tcase_max_C: number;
  flow_rate_LPM: number;
  pumping_power_W: number;
  max_velocity_m_s: number;
  valid: boolean;
  validationMessage: string;
  inferenceTime: number;
}

export interface AppState {
  dataset: DesignCase[] | null;
  cell1Done: boolean;
  cell2Done: boolean;
  cell3Done: boolean;
  cell4Done: boolean;
  cell5Done: boolean;
  cell6Done: boolean;
  cell7Done: boolean;
}
