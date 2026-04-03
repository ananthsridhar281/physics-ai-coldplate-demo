import React, { useEffect, useRef } from 'react';
import Plotly from 'plotly.js-dist-min';
import { DesignCase } from '../../types';
import { colors } from '../../theme';
import { computeStats } from '../../data/generateDataset';

interface Props {
  dataset: DesignCase[];
}

export default function OutputDistributions({ dataset }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const rVals = dataset.map(d => d.R_thermal_C_per_W);
    const tVals = dataset.map(d => d.Tcase_max_C);
    const fVals = dataset.map(d => d.flow_rate_LPM);

    const rStats = computeStats(rVals);
    const tStats = computeStats(tVals);
    const fStats = computeStats(fVals);

    const traces: Plotly.Data[] = [
      {
        x: rVals, type: 'histogram',
        marker: { color: colors.primary, opacity: 0.8 },
        name: 'R_thermal',
        xaxis: 'x1', yaxis: 'y1',
        showlegend: false,
      } as Plotly.Data,
      {
        x: tVals, type: 'histogram',
        marker: { color: colors.teal, opacity: 0.8 },
        name: 'Tcase_max',
        xaxis: 'x2', yaxis: 'y2',
        showlegend: false,
      } as Plotly.Data,
      {
        x: fVals, type: 'histogram',
        marker: { color: colors.orange, opacity: 0.8 },
        name: 'Flow Rate',
        xaxis: 'x3', yaxis: 'y3',
        showlegend: false,
      } as Plotly.Data,
    ];

    const annotations: Partial<Plotly.Annotations>[] = [
      { xref: 'paper', yref: 'paper', x: 0.13, y: 1.02, text: `R_thermal  μ=${rStats.mean.toFixed(2)} σ=${rStats.std.toFixed(2)}`, showarrow: false, font: { size: 10, color: colors.primary }, xanchor: 'center' },
      { xref: 'paper', yref: 'paper', x: 0.5, y: 1.02, text: `Tcase_max  μ=${tStats.mean.toFixed(1)} σ=${tStats.std.toFixed(1)}`, showarrow: false, font: { size: 10, color: colors.teal }, xanchor: 'center' },
      { xref: 'paper', yref: 'paper', x: 0.87, y: 1.02, text: `Flow Rate  μ=${fStats.mean.toFixed(2)} σ=${fStats.std.toFixed(2)}`, showarrow: false, font: { size: 10, color: colors.orange }, xanchor: 'center' },
      { xref: 'paper', yref: 'paper', x: 0.13, y: -0.08, text: '°C/W', showarrow: false, font: { size: 10, color: colors.textLow } },
      { xref: 'paper', yref: 'paper', x: 0.5, y: -0.08, text: '°C', showarrow: false, font: { size: 10, color: colors.textLow } },
      { xref: 'paper', yref: 'paper', x: 0.87, y: -0.08, text: 'LPM', showarrow: false, font: { size: 10, color: colors.textLow } },
    ];

    const layout: Partial<Plotly.Layout> = {
      paper_bgcolor: colors.surfaceDark,
      plot_bgcolor: colors.bg,
      font: { color: colors.textLow, family: 'Inter, sans-serif', size: 10 },
      height: 280,
      margin: { l: 40, r: 20, t: 30, b: 50 },
      grid: { rows: 1, columns: 3, pattern: 'independent' },
      xaxis: { gridcolor: colors.surfaceLight, zerolinecolor: colors.surfaceLight, title: { text: '' } },
      xaxis2: { gridcolor: colors.surfaceLight, zerolinecolor: colors.surfaceLight },
      xaxis3: { gridcolor: colors.surfaceLight, zerolinecolor: colors.surfaceLight },
      yaxis: { gridcolor: colors.surfaceLight, zerolinecolor: colors.surfaceLight },
      yaxis2: { gridcolor: colors.surfaceLight, zerolinecolor: colors.surfaceLight },
      yaxis3: { gridcolor: colors.surfaceLight, zerolinecolor: colors.surfaceLight },
      annotations,
    };

    Plotly.newPlot(ref.current, traces, layout, { displayModeBar: false, responsive: true });
    return () => { if (ref.current) Plotly.purge(ref.current); };
  }, [dataset]);

  return <div ref={ref} style={{ width: '100%' }} />;
}
