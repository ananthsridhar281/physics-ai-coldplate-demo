import React, { useEffect, useRef } from 'react';
import Plotly from 'plotly.js-dist-min';
import { colors } from '../../theme';

interface Props {
  model: 'domino' | 'geotransolver';
}

function seededRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

export default function TrainingLossPlot({ model }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const rng = seededRng(model === 'domino' ? 42 : 99);
    const epochs: number[] = [];
    const trainLoss: number[] = [];
    const valLoss: number[] = [];

    if (model === 'domino') {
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
    } else {
      for (let e = 0; e <= 600; e += 5) {
        epochs.push(e);
        let t: number;
        if (e <= 20) {
          t = 0.6 + e * 0.005;
        } else {
          const progress = (e - 20) / (600 - 20);
          t = 0.008 + (0.6 - 0.008) * 0.5 * (1 + Math.cos(Math.PI * progress));
        }
        t = Math.max(0.0076, t + (rng() - 0.5) * 0.002);
        trainLoss.push(t);
        valLoss.push(t * 1.04 + (rng() - 0.5) * 0.0015);
      }
    }

    const trainColor = model === 'domino' ? colors.primary : colors.orange;
    const valColor = model === 'domino' ? colors.primaryInteractive : '#ffd580';

    const traces: Plotly.Data[] = [
      {
        x: epochs, y: trainLoss, type: 'scatter', mode: 'lines',
        name: 'Train Loss', line: { color: trainColor, width: 2 },
      },
      {
        x: epochs, y: valLoss, type: 'scatter', mode: 'lines',
        name: 'Val Loss', line: { color: valColor, width: 2, dash: 'dash' },
      },
    ];

    const layout: Partial<Plotly.Layout> = {
      paper_bgcolor: colors.surfaceDark,
      plot_bgcolor: colors.bg,
      font: { color: colors.textLow, family: 'Inter, sans-serif', size: 11 },
      height: 300,
      margin: { l: 60, r: 20, t: 20, b: 50 },
      xaxis: {
        title: { text: 'Epoch', font: { size: 11 } },
        gridcolor: colors.surfaceLight,
        zerolinecolor: colors.surfaceLight,
      },
      yaxis: {
        title: { text: 'Loss (log scale)', font: { size: 11 } },
        type: 'log',
        gridcolor: colors.surfaceLight,
        zerolinecolor: colors.surfaceLight,
      },
      legend: { bgcolor: 'rgba(0,0,0,0)', font: { size: 11 } },
    };

    Plotly.newPlot(ref.current, traces, layout, { displayModeBar: false, responsive: true });
    return () => { if (ref.current) Plotly.purge(ref.current); };
  }, [model]);

  return <div ref={ref} style={{ width: '100%' }} />;
}
