import { InferenceParams, InferenceResult } from '../types';

function hashParams(params: InferenceParams): number {
  const str = JSON.stringify(params);
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function seededRng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

function getFluidProps(coolant: 'DI_water' | 'PG25', Tin_C: number) {
  const dT = Tin_C - 25;
  if (coolant === 'DI_water') {
    return {
      rho: 997,
      mu: 0.89e-3 * Math.pow(0.97, dT),
      k_fluid: 0.607 * (1 + 0.002 * dT),
      cp: 4180 * (1 + 0.002 * dT),
    };
  } else {
    return {
      rho: 1025,
      mu: 2.1e-3 * Math.pow(0.97, dT),
      k_fluid: 0.46 * (1 + 0.002 * dT),
      cp: 3900 * (1 + 0.002 * dT),
    };
  }
}

function computePhysics(params: InferenceParams, noiseRng: () => number, noiseScale: number): InferenceResult {
  const {
    channel_width_mm, channel_height_mm, base_thickness_mm,
    fin_thickness_mm, active_length_mm, coolant, plate_material,
    Tin_C, dP_plate_kPa, P_total_W,
  } = params;

  const fluid = getFluidProps(coolant, Tin_C);
  const k_plate = plate_material === 'Cu' ? 385 : 205;

  const active_width_mm = 30; // fixed for inference
  const pitch = channel_width_mm + fin_thickness_mm;
  const n_channels = Math.max(1, Math.floor(active_width_mm / pitch));
  const path_count = Math.max(1, Math.round(n_channels / 2));

  const w = channel_width_mm * 1e-3;
  const h = channel_height_mm * 1e-3;
  const L = active_length_mm * 1e-3;
  const dP_Pa = dP_plate_kPa * 1000;

  let flow_rate_LPM =
    (dP_Pa * Math.pow(w, 3) * Math.pow(h, 3) * path_count) /
    (12 * fluid.mu * L * (w + h)) * 60000;

  flow_rate_LPM = Math.max(0.01, Math.min(flow_rate_LPM, 30));
  const Q_m3s = flow_rate_LPM / 60000;
  const A_channel = w * h;
  const total_channel_area = path_count * A_channel;
  const max_velocity_m_s = Q_m3s / Math.max(total_channel_area, 1e-9);

  const Dh = 2 * w * h / (w + h);
  const Re = (fluid.rho * max_velocity_m_s * Dh) / fluid.mu;
  const Nu = 0.023 * Math.pow(Math.max(Re, 1), 0.8) * Math.pow(fluid.cp * fluid.mu / fluid.k_fluid, 0.4);
  const h_conv = Math.max(500, Math.min(Nu * fluid.k_fluid / Dh, 20000));

  const A_base = active_length_mm * active_width_mm * 1e-6;
  const A_channel_wall = n_channels * h * L;
  const TIM_thickness_um = 50;
  const TIM_k = 3.0;
  const source_footprint_x_mm = Math.min(active_width_mm * 0.6, 12);
  const source_footprint_y_mm = Math.min(active_length_mm * 0.6, 15);
  const A_source = source_footprint_x_mm * source_footprint_y_mm * 1e-6;

  const R_cond = (base_thickness_mm * 1e-3) / (k_plate * Math.max(A_base, 1e-9));
  const R_conv = 1 / (h_conv * Math.max(A_channel_wall, 1e-9));
  const R_TIM = (TIM_thickness_um * 1e-6) / (TIM_k * Math.max(A_source, 1e-9));
  let R_thermal_C_per_W = R_cond + R_conv + R_TIM;
  R_thermal_C_per_W = Math.max(0.3, Math.min(R_thermal_C_per_W, 6.0));

  // Add model noise
  const rNoise = (noiseRng() - 0.5) * 2 * noiseScale;
  R_thermal_C_per_W = Math.max(0.3, R_thermal_C_per_W * (1 + rNoise));

  const noise = (noiseRng() - 0.5) * 1.5;
  const Tcase_max_C = Tin_C + P_total_W * R_thermal_C_per_W + noise;
  const pumping_power_W = (dP_Pa * Q_m3s) / 0.65;

  const valid = max_velocity_m_s <= 1.5 && Tcase_max_C <= 95;
  let validationMessage = '✓ Valid Design';
  if (max_velocity_m_s > 1.5) validationMessage = '⚠ Velocity Limit Exceeded';
  if (Tcase_max_C > 95) validationMessage = '✗ Thermal Limit Exceeded';

  return {
    R_thermal_C_per_W: Math.round(R_thermal_C_per_W * 10000) / 10000,
    Tcase_max_C: Math.round(Tcase_max_C * 10) / 10,
    flow_rate_LPM: Math.round(flow_rate_LPM * 1000) / 1000,
    pumping_power_W: Math.round(pumping_power_W * 1000) / 1000,
    max_velocity_m_s: Math.round(max_velocity_m_s * 1000) / 1000,
    valid,
    validationMessage,
    inferenceTime: 0,
  };
}

export function runInference(params: InferenceParams): {
  domino: InferenceResult;
  geotransolver: InferenceResult;
} {
  const hash = hashParams(params);
  const dominoRng = seededRng(hash);
  const geoRng = seededRng(hash + 9999);

  // DoMINO has ~4% model error
  const domino = computePhysics(params, dominoRng, 0.038);
  domino.inferenceTime = 11;

  // GeoTransolver has ~2% model error (closer to true)
  const geotransolver = computePhysics(params, geoRng, 0.019);
  geotransolver.inferenceTime = 8;

  return { domino, geotransolver };
}

export function generateHeatmapGrid(
  params: InferenceParams,
  result: InferenceResult,
  modelVariant: 'domino' | 'geotransolver'
): number[][] {
  const nx = 60;
  const ny = 40;
  const { Tin_C, P_total_W, channel_width_mm, active_length_mm, base_thickness_mm } = params;
  const Tmax = result.Tcase_max_C;
  const Tmin = Tin_C;

  const hash = hashParams(params) + (modelVariant === 'geotransolver' ? 77777 : 0);
  const rng = seededRng(hash);

  // Hotspot center relative position
  const hotspot_x_frac = 0.45 + (rng() - 0.5) * 0.1;
  const hotspot_y_frac = 0.55 + (rng() - 0.5) * 0.1;
  const sigma_x = 0.15 + (base_thickness_mm - 0.5) / (2.5 - 0.5) * 0.1;
  const sigma_y = 0.18 + (base_thickness_mm - 0.5) / (2.5 - 0.5) * 0.1;

  const grid: number[][] = [];
  for (let iy = 0; iy < ny; iy++) {
    const row: number[] = [];
    const yFrac = iy / (ny - 1);
    // Coolant heats up along length direction
    const baseT = Tin_C + (Tmax - Tin_C) * 0.3 * yFrac;

    for (let ix = 0; ix < nx; ix++) {
      const xFrac = ix / (nx - 1);
      const dx = (xFrac - hotspot_x_frac) / sigma_x;
      const dy = (yFrac - hotspot_y_frac) / sigma_y;
      const gaussian = Math.exp(-0.5 * (dx * dx + dy * dy));
      const hotspotDelta = (Tmax - Tmin) * 0.7 * gaussian * (P_total_W / 20) * (channel_width_mm > 0.3 ? 0.85 : 1.0);
      const noise = (rng() - 0.5) * 0.5;
      row.push(baseT + hotspotDelta + noise);
    }
    grid.push(row);
  }

  // Adjust peak for geotransolver (slightly lower)
  if (modelVariant === 'geotransolver') {
    for (let iy = 0; iy < ny; iy++) {
      for (let ix = 0; ix < nx; ix++) {
        grid[iy][ix] = grid[iy][ix] * 0.97 + Tin_C * 0.03;
      }
    }
  }

  return grid;
}
