import React, { useState } from 'react';
import { Box } from '@mui/material';
import { colors } from '../theme';
import { InferenceParams, InferenceResult } from '../types';
import { runInference } from '../data/inferenceEngine';
import ControlPanel from './ControlPanel';
import ColdPlateViz from './ColdPlateViz';
import ResultsPanel from './ResultsPanel';

const defaultParams: InferenceParams = {
  channel_width_mm: 0.30,
  channel_height_mm: 0.80,
  base_thickness_mm: 1.20,
  fin_thickness_mm: 0.15,
  active_length_mm: 20,
  coolant: 'DI_water',
  plate_material: 'Cu',
  Tin_C: 30,
  dP_plate_kPa: 25,
  P_total_W: 16,
};

export default function InferencePage() {
  const [params, setParams] = useState<InferenceParams>(defaultParams);
  const [compareMode, setCompareMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [dominoResult, setDominoResult] = useState<InferenceResult | null>(null);
  const [geoResult, setGeoResult] = useState<InferenceResult | null>(null);
  const [latestParams, setLatestParams] = useState<InferenceParams>(defaultParams);

  const handleRun = async () => {
    setLoading(true);
    setLatestParams(params);
    // Simulate inference latency
    await new Promise(r => setTimeout(r, 1500));
    const results = runInference(params);
    setDominoResult(results.domino);
    setGeoResult(results.geotransolver);
    setLoading(false);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        height: 'calc(100vh - 56px)',
        backgroundColor: colors.bg,
        overflow: 'hidden',
      }}
    >
      <ControlPanel
        params={params}
        compareMode={compareMode}
        onParamsChange={setParams}
        onCompareModeChange={setCompareMode}
        onRun={handleRun}
        running={loading}
      />

      <ColdPlateViz
        params={latestParams}
        dominoResult={dominoResult}
        geoResult={compareMode ? geoResult : null}
        compareMode={compareMode}
      />

      <ResultsPanel
        loading={loading}
        dominoResult={dominoResult}
        geoResult={geoResult}
        compareMode={compareMode}
      />
    </Box>
  );
}
