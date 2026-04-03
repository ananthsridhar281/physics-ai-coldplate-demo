import React, { useEffect, useRef } from 'react';
import { Box, Typography } from '@mui/material';
import Plotly from 'plotly.js-dist-min';
import { colors } from '../theme';
import { InferenceParams, InferenceResult } from '../types';
import { generateHeatmapGrid } from '../data/inferenceEngine';

interface Props {
  params: InferenceParams;
  dominoResult: InferenceResult | null;
  geoResult: InferenceResult | null;
  compareMode: boolean;
}

function HeatmapPanel({
  params, result, modelVariant, title,
}: {
  params: InferenceParams;
  result: InferenceResult;
  modelVariant: 'domino' | 'geotransolver';
  title: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const grid = generateHeatmapGrid(params, result, modelVariant);
    const Tmin = params.Tin_C;
    const Tmax = Math.max(...grid.map(row => Math.max(...row)));

    // Channel lines
    const pitch = params.channel_width_mm + params.fin_thickness_mm;
    const active_width_mm = 30;
    const n_channels = Math.max(1, Math.floor(active_width_mm / pitch));
    const channelXFracs: number[] = [];
    for (let i = 0; i < n_channels; i++) {
      channelXFracs.push((i + 0.5) / n_channels);
    }

    const traces: Plotly.Data[] = [
      {
        type: 'heatmap',
        z: grid,
        colorscale: 'RdYlBu',
        reversescale: true,
        zmin: Tmin - 2,
        zmax: Tmax + 2,
        colorbar: {
          title: { text: '°C', font: { size: 10, color: colors.textLow } },
          tickfont: { size: 9, color: colors.textLow },
          thickness: 12,
          len: 0.85,
        },
        hovertemplate: 'T: %{z:.1f}°C<extra></extra>',
      },
    ];

    // Add channel lines as shapes
    const shapes: Partial<Plotly.Shape>[] = channelXFracs.slice(0, 30).map(xf => ({
      type: 'line',
      xref: 'paper',
      yref: 'paper',
      x0: xf,
      x1: xf,
      y0: 0,
      y1: 1,
      line: { color: 'rgba(0,0,0,0.2)', width: 0.5 },
    }));

    const layout: Partial<Plotly.Layout> = {
      title: { text: title, font: { color: colors.textLow, size: 12 } },
      paper_bgcolor: colors.surfaceDark,
      plot_bgcolor: colors.bg,
      font: { color: colors.textLow, family: 'Inter, sans-serif', size: 10 },
      height: 320,
      margin: { l: 40, r: 70, t: 35, b: 40 },
      xaxis: {
        title: { text: 'Width →', font: { size: 10 } },
        showticklabels: false,
        gridcolor: 'transparent',
      },
      yaxis: {
        title: { text: 'Flow →', font: { size: 10 } },
        showticklabels: false,
        gridcolor: 'transparent',
      },
      shapes,
    };

    Plotly.newPlot(ref.current, traces, layout, { displayModeBar: false, responsive: true });
    return () => { if (ref.current) Plotly.purge(ref.current); };
  }, [params, result, modelVariant, title]);

  return <div ref={ref} style={{ width: '100%' }} />;
}

function Placeholder() {
  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 320,
      }}
    >
      <Box
        sx={{
          border: `2px dashed ${colors.surfaceLight}`,
          borderRadius: '8px',
          p: 6,
          textAlign: 'center',
          maxWidth: 400,
        }}
      >
        <Box
          sx={{
            width: 200,
            height: 120,
            border: `2px solid ${colors.surfaceLight}`,
            borderRadius: '4px',
            mb: 2,
            mx: 'auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Typography sx={{ fontSize: 11, color: colors.textLow }}>Cold Plate</Typography>
        </Box>
        <Typography sx={{ fontSize: 13, color: colors.textLow }}>
          Adjust parameters and click <strong style={{ color: colors.primaryInteractive }}>Run Inference</strong>
        </Typography>
      </Box>
    </Box>
  );
}

export default function ColdPlateViz({ params, dominoResult, geoResult, compareMode }: Props) {
  return (
    <Box sx={{ flex: 1, p: 2.5, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
      <Typography variant="h6" sx={{ fontSize: 14, fontWeight: 700, color: colors.textHigh, mb: 2 }}>
        Surface Temperature Field
      </Typography>

      {!dominoResult ? (
        <Placeholder />
      ) : compareMode && geoResult ? (
        <Box sx={{ display: 'flex', gap: 1, flex: 1 }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <HeatmapPanel params={params} result={dominoResult} modelVariant="domino" title="DoMINO" />
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <HeatmapPanel params={params} result={geoResult} modelVariant="geotransolver" title="GeoTransolver" />
          </Box>
        </Box>
      ) : (
        <HeatmapPanel params={params} result={dominoResult} modelVariant="domino" title="Physics AI Prediction" />
      )}

      {dominoResult && (
        <Box
          sx={{
            mt: 2,
            p: 1.25,
            borderRadius: '6px',
            backgroundColor: colors.surfaceMedium,
            border: `1px solid ${colors.surfaceLight}`,
            textAlign: 'center',
          }}
        >
          <Typography sx={{ fontSize: 12, color: colors.textLow }}>
            Full CFD: ~2.5 hours{'  |  '}Physics AI inference: ~10 seconds{'  |  '}
            <strong style={{ color: colors.primaryInteractive }}>900× faster</strong>
          </Typography>
        </Box>
      )}
    </Box>
  );
}
