import React, { useEffect, useRef } from 'react';
import { Box, Typography } from '@mui/material';
import Plotly from 'plotly.js-dist-min';
import { colors } from '../../theme';

const PLOTLY_CONFIG = { displayModeBar: false, responsive: true };

const plotlyLayout = (title: string): Partial<Plotly.Layout> => ({
  title: { text: title, font: { color: colors.textLow, size: 13 } },
  paper_bgcolor: colors.surfaceDark,
  plot_bgcolor: colors.bg,
  font: { color: colors.textLow, family: 'Inter, sans-serif', size: 11 },
  xaxis: { gridcolor: colors.surfaceLight, zerolinecolor: colors.surfaceLight },
  yaxis: { gridcolor: colors.surfaceLight, zerolinecolor: colors.surfaceLight },
  margin: { l: 60, r: 20, t: 50, b: 50 },
  legend: { bgcolor: 'rgba(0,0,0,0)', font: { size: 11 } },
});

function generateDoMINOLoss() {
  const epochs: number[] = [];
  const trainLoss: number[] = [];
  const valLoss: number[] = [];
  let seed = 42;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) & 0xffffffff;
    return (seed >>> 0) / 0xffffffff;
  };

  for (let e = 0; e <= 800; e += 5) {
    epochs.push(e);
    let t: number;
    if (e <= 200) {
      t = 0.9 * Math.exp(-e / 50) + 0.05;
    } else if (e <= 400) {
      t = 0.05 + (0.028 - 0.05) * ((e - 200) / 200);
    } else {
      t = 0.028 * Math.exp(-(e - 400) / 400) + 0.0098;
    }
    t = Math.max(0.009, t + (rng() - 0.5) * 0.003);
    trainLoss.push(t);
    valLoss.push(t * 1.08 + (rng() - 0.5) * 0.002);
  }
  return { epochs, trainLoss, valLoss };
}

function generateGeoLoss() {
  const epochs: number[] = [];
  const trainLoss: number[] = [];
  const valLoss: number[] = [];
  let seed = 99;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) & 0xffffffff;
    return (seed >>> 0) / 0xffffffff;
  };

  for (let e = 0; e <= 600; e += 5) {
    epochs.push(e);
    let t: number;
    if (e <= 20) {
      t = 0.6 + e * 0.005; // warmup plateau
    } else {
      // cosine annealing
      const progress = (e - 20) / (600 - 20);
      t = 0.008 + (0.6 - 0.008) * 0.5 * (1 + Math.cos(Math.PI * progress));
    }
    t = Math.max(0.0076, t + (rng() - 0.5) * 0.002);
    trainLoss.push(t);
    valLoss.push(t * 1.04 + (rng() - 0.5) * 0.0015);
  }
  return { epochs, trainLoss, valLoss };
}

function CombinedLossPlot() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const d = generateDoMINOLoss();
    const g = generateGeoLoss();

    const traces: Plotly.Data[] = [
      {
        x: d.epochs, y: d.trainLoss, type: 'scatter', mode: 'lines',
        name: 'DoMINO Train', line: { color: colors.primary, width: 2 },
      },
      {
        x: d.epochs, y: d.valLoss, type: 'scatter', mode: 'lines',
        name: 'DoMINO Val', line: { color: colors.primary, width: 1.5, dash: 'dot' },
      },
      {
        x: g.epochs, y: g.trainLoss, type: 'scatter', mode: 'lines',
        name: 'GeoTransolver Train', line: { color: colors.orange, width: 2 },
      },
      {
        x: g.epochs, y: g.valLoss, type: 'scatter', mode: 'lines',
        name: 'GeoTransolver Val', line: { color: colors.orange, width: 1.5, dash: 'dot' },
      },
    ];

    const layout: Partial<Plotly.Layout> = {
      ...plotlyLayout('Combined Training Loss Comparison'),
      yaxis: {
        ...plotlyLayout('').yaxis,
        type: 'log',
        title: { text: 'Loss (log scale)', font: { size: 11 } },
      },
      xaxis: {
        ...plotlyLayout('').xaxis,
        title: { text: 'Epoch', font: { size: 11 } },
      },
      height: 340,
    };

    Plotly.newPlot(ref.current, traces, layout, PLOTLY_CONFIG);
    return () => { if (ref.current) Plotly.purge(ref.current); };
  }, []);

  return <div ref={ref} style={{ width: '100%' }} />;
}

function ModelComparisonBars() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const metrics = ['R_thermal', 'Tcase_max', 'Flow_rate'];
    const dominoMAPE = [3.8, 4.5, 2.1];
    const geoMAPE = [1.9, 2.2, 1.3];

    const traces: Plotly.Data[] = [
      {
        x: metrics,
        y: dominoMAPE,
        type: 'bar',
        name: 'DoMINO',
        marker: { color: colors.primary },
        text: dominoMAPE.map(v => `${v}%`),
        textposition: 'outside',
        textfont: { size: 11, color: colors.textLow },
      },
      {
        x: metrics,
        y: geoMAPE,
        type: 'bar',
        name: 'GeoTransolver',
        marker: { color: colors.orange },
        text: geoMAPE.map(v => `${v}%`),
        textposition: 'outside',
        textfont: { size: 11, color: colors.textLow },
      },
    ];

    const layout: Partial<Plotly.Layout> = {
      ...plotlyLayout('Model Comparison — MAPE (%) by Output'),
      barmode: 'group',
      yaxis: {
        ...plotlyLayout('').yaxis,
        title: { text: 'MAPE (%)', font: { size: 11 } },
        range: [0, 6],
      },
      height: 320,
    };

    Plotly.newPlot(ref.current, traces, layout, PLOTLY_CONFIG);
    return () => { if (ref.current) Plotly.purge(ref.current); };
  }, []);

  return <div ref={ref} style={{ width: '100%' }} />;
}

interface Cell7Props {
  completed: boolean;
}

export default function Cell7Comparison({ completed }: Cell7Props) {
  return (
    <Box>
      <Typography sx={{ fontSize: 13, color: colors.textLow, mb: 2 }}>
        Compare DoMINO and GeoTransolver training dynamics and prediction accuracy across all three thermal outputs.
      </Typography>

      {!completed && (
        <Box
          sx={{
            p: 3,
            borderRadius: '6px',
            border: `1px dashed ${colors.surfaceLight}`,
            textAlign: 'center',
          }}
        >
          <Typography sx={{ fontSize: 13, color: colors.textLow }}>
            Run this cell to see architecture comparison charts
          </Typography>
        </Box>
      )}

      {completed && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <CombinedLossPlot />
          <ModelComparisonBars />

          <Box
            sx={{
              p: 2,
              borderRadius: '6px',
              backgroundColor: `${colors.primary}18`,
              border: `1px solid ${colors.primary}44`,
            }}
          >
            <Typography sx={{ fontSize: 13, fontWeight: 600, color: colors.primaryInteractive, mb: 0.5 }}>
              Summary
            </Typography>
            <Typography sx={{ fontSize: 12, color: colors.textLow, lineHeight: 1.8 }}>
              GeoTransolver outperforms DoMINO across all outputs. Final losses: DoMINO 0.0098 vs GeoTransolver 0.0076 (−22%). MAPE improvements: R_thermal 1.9% vs 3.8%, Tcase_max 2.2% vs 4.5%, Flow_rate 1.3% vs 2.1%. GeoTransolver's geometry-aware attention mechanism captures heat spreading effects more accurately.
            </Typography>
          </Box>
        </Box>
      )}
    </Box>
  );
}
