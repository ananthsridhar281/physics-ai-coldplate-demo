import React, { useEffect, useRef } from 'react';
import Plotly from 'plotly.js-dist-min';
import { colors } from '../../theme';

interface MetricEntry {
  r2: number;
  mape: number;
}

interface Props {
  metrics: {
    R_thermal: MetricEntry;
    Tcase_max: MetricEntry;
    flow_rate: MetricEntry;
  };
  modelColor: string;
}

function seededRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

function generateErrors(mape: number, n: number, seed: number): number[] {
  const rng = seededRng(seed);
  const errors: number[] = [];
  for (let i = 0; i < n; i++) {
    // Log-normal-ish error distribution centered around MAPE
    const u1 = rng();
    const u2 = rng();
    const z = Math.sqrt(-2 * Math.log(Math.max(u1, 1e-10))) * Math.cos(2 * Math.PI * u2);
    const err = Math.abs(mape + z * mape * 0.5);
    errors.push(Math.min(err, mape * 4));
  }
  return errors;
}

export default function ErrorDistribution({ metrics, modelColor }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const outputs = [
      { label: 'R_thermal', mape: metrics.R_thermal.mape, seed: 10, xaxis: 'x1', yaxis: 'y1' },
      { label: 'Tcase_max', mape: metrics.Tcase_max.mape, seed: 20, xaxis: 'x2', yaxis: 'y2' },
      { label: 'Flow Rate', mape: metrics.flow_rate.mape, seed: 30, xaxis: 'x3', yaxis: 'y3' },
    ];

    const traces: Plotly.Data[] = outputs.map(out => ({
      x: generateErrors(out.mape, 100, out.seed),
      type: 'histogram',
      nbinsx: 20,
      marker: { color: modelColor, opacity: 0.8 },
      name: out.label,
      showlegend: false,
      xaxis: out.xaxis,
      yaxis: out.yaxis,
    }));

    const annotations: Partial<Plotly.Annotations>[] = outputs.map((out, idx) => ({
      xref: 'paper', yref: 'paper',
      x: idx === 0 ? 0.13 : idx === 1 ? 0.5 : 0.87,
      y: 1.04,
      text: `${out.label}  MAPE=${out.mape}%`,
      showarrow: false,
      font: { size: 10, color: modelColor },
      xanchor: 'center',
    }));

    const axisStyle = { gridcolor: colors.surfaceLight, zerolinecolor: colors.surfaceLight };

    const layout: Partial<Plotly.Layout> = {
      paper_bgcolor: colors.surfaceDark,
      plot_bgcolor: colors.bg,
      font: { color: colors.textLow, family: 'Inter, sans-serif', size: 10 },
      height: 260,
      margin: { l: 40, r: 20, t: 30, b: 50 },
      grid: { rows: 1, columns: 3, pattern: 'independent' },
      xaxis: { ...axisStyle, title: { text: 'Abs % Error', font: { size: 10 } } },
      xaxis2: { ...axisStyle, title: { text: 'Abs % Error', font: { size: 10 } } },
      xaxis3: { ...axisStyle, title: { text: 'Abs % Error', font: { size: 10 } } },
      yaxis: axisStyle,
      yaxis2: axisStyle,
      yaxis3: axisStyle,
      annotations,
    };

    Plotly.newPlot(ref.current, traces, layout, { displayModeBar: false, responsive: true });
    return () => { if (ref.current) Plotly.purge(ref.current); };
  }, [metrics, modelColor]);

  return <div ref={ref} style={{ width: '100%' }} />;
}
