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
  model: 'domino' | 'geotransolver';
}

function seededRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

function generateParityData(
  n: number,
  range: [number, number],
  mape: number,
  seed: number
): { truth: number[]; predicted: number[]; isTrain: boolean[] } {
  const rng = seededRng(seed);
  const truth: number[] = [];
  const predicted: number[] = [];
  const isTrain: boolean[] = [];

  for (let i = 0; i < n; i++) {
    const t = range[0] + rng() * (range[1] - range[0]);
    const noise = (rng() - 0.5) * 2 * t * (mape / 100) * 1.5;
    truth.push(t);
    predicted.push(t + noise);
    isTrain.push(i < n * 0.8);
  }
  return { truth, predicted, isTrain };
}

export default function ParityPlots({ metrics, modelColor, model }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const seed = model === 'domino' ? 42 : 77;
    const trainColor = modelColor;
    const valColor = colors.teal;

    const outputs = [
      {
        label: 'R_thermal (°C/W)',
        range: [0.3, 4.5] as [number, number],
        mape: metrics.R_thermal.mape,
        r2: metrics.R_thermal.r2,
        seed: seed,
        xaxis: 'x1', yaxis: 'y1',
      },
      {
        label: 'Tcase_max (°C)',
        range: [25, 92] as [number, number],
        mape: metrics.Tcase_max.mape,
        r2: metrics.Tcase_max.r2,
        seed: seed + 1,
        xaxis: 'x2', yaxis: 'y2',
      },
      {
        label: 'Flow Rate (LPM)',
        range: [0.05, 8] as [number, number],
        mape: metrics.flow_rate.mape,
        r2: metrics.flow_rate.r2,
        seed: seed + 2,
        xaxis: 'x3', yaxis: 'y3',
      },
    ];

    const traces: Plotly.Data[] = [];
    const annotations: Partial<Plotly.Annotations>[] = [];

    outputs.forEach((out, idx) => {
      const data = generateParityData(120, out.range, out.mape, out.seed);
      const trainTruth = data.truth.filter((_, i) => data.isTrain[i]);
      const trainPred = data.predicted.filter((_, i) => data.isTrain[i]);
      const valTruth = data.truth.filter((_, i) => !data.isTrain[i]);
      const valPred = data.predicted.filter((_, i) => !data.isTrain[i]);

      // Perfect prediction line
      traces.push({
        x: out.range,
        y: out.range,
        type: 'scatter',
        mode: 'lines',
        line: { color: 'rgba(255,255,255,0.4)', width: 1.5, dash: 'dash' },
        showlegend: false,
        xaxis: out.xaxis, yaxis: out.yaxis,
      });

      traces.push({
        x: trainTruth,
        y: trainPred,
        type: 'scatter',
        mode: 'markers',
        marker: { color: trainColor, size: 4, opacity: 0.7 },
        name: idx === 0 ? 'Train' : undefined,
        showlegend: idx === 0,
        xaxis: out.xaxis, yaxis: out.yaxis,
      });

      traces.push({
        x: valTruth,
        y: valPred,
        type: 'scatter',
        mode: 'markers',
        marker: { color: valColor, size: 4, opacity: 0.7 },
        name: idx === 0 ? 'Validation' : undefined,
        showlegend: idx === 0,
        xaxis: out.xaxis, yaxis: out.yaxis,
      });

      const xFrac = idx === 0 ? 0.13 : idx === 1 ? 0.5 : 0.87;
      annotations.push({
        xref: 'paper', yref: 'paper',
        x: xFrac, y: 1.03,
        text: out.label,
        showarrow: false,
        font: { size: 10, color: colors.textLow },
        xanchor: 'center',
      });
      annotations.push({
        xref: 'paper', yref: 'paper',
        x: xFrac, y: -0.07,
        text: `R²=${out.r2.toFixed(3)}  MAPE=${out.mape}%`,
        showarrow: false,
        font: { size: 9, color: trainColor },
        xanchor: 'center',
      });
    });

    const axisStyle = { gridcolor: colors.surfaceLight, zerolinecolor: colors.surfaceLight };

    const layout: Partial<Plotly.Layout> = {
      paper_bgcolor: colors.surfaceDark,
      plot_bgcolor: colors.bg,
      font: { color: colors.textLow, family: 'Inter, sans-serif', size: 10 },
      height: 320,
      margin: { l: 50, r: 20, t: 30, b: 65 },
      grid: { rows: 1, columns: 3, pattern: 'independent' },
      xaxis: { ...axisStyle, title: { text: 'CFD Truth', font: { size: 10 } } },
      xaxis2: { ...axisStyle, title: { text: 'CFD Truth', font: { size: 10 } } },
      xaxis3: { ...axisStyle, title: { text: 'CFD Truth', font: { size: 10 } } },
      yaxis: { ...axisStyle, title: { text: 'Predicted', font: { size: 10 } } },
      yaxis2: axisStyle,
      yaxis3: axisStyle,
      annotations,
      legend: { x: 0.38, y: 1.12, orientation: 'h', bgcolor: 'rgba(0,0,0,0)', font: { size: 10 } },
    };

    Plotly.newPlot(ref.current, traces, layout, { displayModeBar: false, responsive: true });
    return () => { if (ref.current) Plotly.purge(ref.current); };
  }, [metrics, modelColor, model]);

  return <div ref={ref} style={{ width: '100%' }} />;
}
