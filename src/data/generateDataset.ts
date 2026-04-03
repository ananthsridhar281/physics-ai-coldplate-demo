import { DesignCase } from '../types';

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

function getFluidProperties(coolant: 'DI_water' | 'PG25', Tin_C: number) {
  const dT = Tin_C - 25;
  if (coolant === 'DI_water') {
    const mu0 = 0.89e-3;
    const k0 = 0.607;
    const cp0 = 4180;
    return {
      rho: 997,
      mu: mu0 * Math.pow(0.97, dT),
      k_fluid: k0 * (1 + 0.002 * dT),
      cp: cp0 * (1 + 0.002 * dT),
    };
  } else {
    const mu0 = 2.1e-3;
    const k0 = 0.46;
    const cp0 = 3900;
    return {
      rho: 1025,
      mu: mu0 * Math.pow(0.97, dT),
      k_fluid: k0 * (1 + 0.002 * dT),
      cp: cp0 * (1 + 0.002 * dT),
    };
  }
}

function lhsStratify(n: number, rng: () => number): number[] {
  const result: number[] = [];
  for (let i = 0; i < n; i++) {
    result.push((i + rng()) / n);
  }
  // Shuffle
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function generateDataset(n: number = 500): DesignCase[] {
  const rng = seededRandom(42);

  // Generate LHS strata for each continuous parameter
  const lhs_channel_width = lhsStratify(n, rng);
  const lhs_channel_height = lhsStratify(n, rng);
  const lhs_base_thickness = lhsStratify(n, rng);
  const lhs_fin_thickness = lhsStratify(n, rng);
  const lhs_active_length = lhsStratify(n, rng);
  const lhs_active_width = lhsStratify(n, rng);
  const lhs_Tin = lhsStratify(n, rng);
  const lhs_dP = lhsStratify(n, rng);
  const lhs_P_total = lhsStratify(n, rng);
  const lhs_TIM_thickness = lhsStratify(n, rng);
  const lhs_TIM_k = lhsStratify(n, rng);
  const lhs_source_x = lhsStratify(n, rng);
  const lhs_source_y = lhsStratify(n, rng);

  const cases: DesignCase[] = [];

  for (let i = 0; i < n; i++) {
    // Categorical assignments
    const isEdgeBiased = rng() < 0.275;
    const coolant_family: 'DI_water' | 'PG25' = rng() < 0.6 ? 'DI_water' : 'PG25';
    const plate_material: 'Cu' | 'Al' = rng() < 0.7 ? 'Cu' : 'Al';
    const flow_mode: 'pressure_driven' | 'flow_driven' = rng() < 0.8 ? 'pressure_driven' : 'flow_driven';

    // Geometric parameters
    let channel_width_mm = lerp(0.1, 0.8, lhs_channel_width[i]);
    let channel_height_mm = lerp(0.2, 1.5, lhs_channel_height[i]);
    let base_thickness_mm = lerp(0.5, 2.5, lhs_base_thickness[i]);
    const fin_thickness_mm = lerp(0.08, 0.40, lhs_fin_thickness[i]);
    let active_length_mm = lerp(6, 35, lhs_active_length[i]);
    const active_width_mm = lerp(10, 40, lhs_active_width[i]);

    // Boundary conditions
    let Tin_C = lerp(20, 45, lhs_Tin[i]);
    let dP_plate_kPa = lerp(5, 80, lhs_dP[i]);
    let P_total_W = lerp(8, 60, lhs_P_total[i]);

    const TIM_thickness_um = lerp(25, 150, lhs_TIM_thickness[i]);
    const TIM_k = lerp(1.0, 8.0, lhs_TIM_k[i]);
    const source_footprint_x_mm = lerp(3, Math.min(active_width_mm * 0.9, 20), lhs_source_x[i]);
    const source_footprint_y_mm = lerp(3, Math.min(active_length_mm * 0.9, 25), lhs_source_y[i]);

    // Edge-biased: push to hard regime
    if (isEdgeBiased) {
      Tin_C = lerp(35, 45, rng());
      P_total_W = lerp(40, 60, rng());
      base_thickness_mm = lerp(0.5, 1.0, rng());
      dP_plate_kPa = lerp(5, 20, rng());
      channel_width_mm = lerp(0.1, 0.25, rng());
    }

    // Derived
    const pitch = channel_width_mm + fin_thickness_mm;
    const n_channels = Math.max(1, Math.floor(active_width_mm / pitch));
    const path_count = Math.max(1, Math.round(n_channels / 2));

    const fluid = getFluidProperties(coolant_family, Tin_C);
    const k_plate = plate_material === 'Cu' ? 385 : 205;

    // Flow rate (Hagen-Poiseuille simplified)
    const w = channel_width_mm * 1e-3;
    const h = channel_height_mm * 1e-3;
    const L = active_length_mm * 1e-3;
    const dP_Pa = dP_plate_kPa * 1000;

    let flow_rate_LPM =
      (dP_Pa * Math.pow(w, 3) * Math.pow(h, 3) * path_count) /
      (12 * fluid.mu * L * (w + h)) *
      60000;

    // Clamp to reasonable range
    flow_rate_LPM = Math.max(0.01, Math.min(flow_rate_LPM, 30));

    const Q_m3s = flow_rate_LPM / 60000;
    const A_channel = w * h;
    const total_channel_area = path_count * A_channel;
    const max_velocity_m_s = Q_m3s / Math.max(total_channel_area, 1e-9);

    // Convection coefficient scales with velocity
    const Re = (fluid.rho * max_velocity_m_s * (2 * w * h / (w + h))) / fluid.mu;
    const Nu = 0.023 * Math.pow(Math.max(Re, 1), 0.8) * Math.pow(fluid.cp * fluid.mu / fluid.k_fluid, 0.4);
    const Dh = 2 * w * h / (w + h);
    const h_conv = Math.max(500, Math.min(Nu * fluid.k_fluid / Dh, 20000));

    // Thermal resistance
    const A_base = active_length_mm * active_width_mm * 1e-6;
    const A_channel_wall = n_channels * h * L;
    const A_source = source_footprint_x_mm * source_footprint_y_mm * 1e-6;

    let R_cond = (base_thickness_mm * 1e-3) / (k_plate * Math.max(A_base, 1e-9));
    let R_conv = 1 / (h_conv * Math.max(A_channel_wall, 1e-9));
    let R_TIM = (TIM_thickness_um * 1e-6) / (TIM_k * Math.max(A_source, 1e-9));
    let R_thermal_C_per_W = R_cond + R_conv + R_TIM;

    // Clamp R
    R_thermal_C_per_W = Math.max(0.3, Math.min(R_thermal_C_per_W, 6.0));

    // Temperature
    const noise = (rng() - 0.5) * 2.0;
    const Tcase_max_C = Tin_C + P_total_W * R_thermal_C_per_W + noise;

    // Pumping power
    const pumping_power_W = (dP_Pa * Q_m3s) / 0.65;

    // Validation
    const valid = max_velocity_m_s <= 1.5 && Tcase_max_C <= 95;

    cases.push({
      coolant_family,
      plate_material,
      flow_mode,
      channel_width_mm: Math.round(channel_width_mm * 1000) / 1000,
      channel_height_mm: Math.round(channel_height_mm * 1000) / 1000,
      base_thickness_mm: Math.round(base_thickness_mm * 1000) / 1000,
      fin_thickness_mm: Math.round(fin_thickness_mm * 1000) / 1000,
      active_length_mm: Math.round(active_length_mm * 10) / 10,
      active_width_mm: Math.round(active_width_mm * 10) / 10,
      n_channels,
      path_count,
      source_footprint_x_mm: Math.round(source_footprint_x_mm * 10) / 10,
      source_footprint_y_mm: Math.round(source_footprint_y_mm * 10) / 10,
      Tin_C: Math.round(Tin_C * 10) / 10,
      dP_plate_kPa: Math.round(dP_plate_kPa * 10) / 10,
      P_total_W: Math.round(P_total_W * 10) / 10,
      TIM_thickness_um: Math.round(TIM_thickness_um),
      TIM_k: Math.round(TIM_k * 10) / 10,
      ...fluid,
      flow_rate_LPM: Math.round(flow_rate_LPM * 1000) / 1000,
      max_velocity_m_s: Math.round(max_velocity_m_s * 1000) / 1000,
      R_thermal_C_per_W: Math.round(R_thermal_C_per_W * 10000) / 10000,
      Tcase_max_C: Math.round(Tcase_max_C * 10) / 10,
      pumping_power_W: Math.round(pumping_power_W * 1000) / 1000,
      valid,
    });
  }

  return cases;
}

export function computeStats(values: number[]) {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length;
  const std = Math.sqrt(variance);
  return { mean, std };
}

export function pearsonCorrelation(x: number[], y: number[]): number {
  const n = x.length;
  const mx = x.reduce((a, b) => a + b, 0) / n;
  const my = y.reduce((a, b) => a + b, 0) / n;
  let num = 0, dx2 = 0, dy2 = 0;
  for (let i = 0; i < n; i++) {
    const dx = x[i] - mx;
    const dy = y[i] - my;
    num += dx * dy;
    dx2 += dx * dx;
    dy2 += dy * dy;
  }
  return num / Math.sqrt(dx2 * dy2 + 1e-12);
}
