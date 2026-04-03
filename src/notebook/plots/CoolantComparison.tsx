import React, { useEffect, useRef } from 'react';
import Plotly from 'plotly.js-dist-min';
import { DesignCase } from '../../types';
import { colors } from '../../theme';

interface Props {
  dataset: DesignCase[];
}

export default function CoolantComparison({ dataset }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const bins = [
      { label: '20–25°C', min: 20, max: 25 },
      { label: '25–35°C', min: 25, max: 35 },
      { label: '35–45°C', min: 35, max: 45 },
    ];

    const traces: Plotly.Data[] = [];

    bins.forEach((bin, binIdx) => {
      const diData = dataset
        .filter(d => d.coolant_family === 'DI_water' && d.Tin_C >= bin.min && d.Tin_C < bin.max)
        .map(d => d.R_thermal_C_per_W);
      const pgData = dataset
        .filter(d => d.coolant_family === 'PG25' && d.Tin_C >= bin.min && d.Tin_C < bin.max)
        .map(d => d.R_thermal_C_per_W);

      if (diData.length > 0) {
        traces.push({
          y: diData,
          type: 'box',
          name: `DI ${bin.label}`,
          marker: { color: colors.primary },
          boxpoints: 'outliers',
          line: { width: 1.5 },
          fillcolor: `${colors.primary}44`,
          offsetgroup: `di_${binIdx}`,
        } as Plotly.Data);
      }

      if (pgData.length > 0) {
        traces.push({
          y: pgData,
          type: 'box',
          name: `PG25 ${bin.label}`,
          marker: { color: colors.teal },
          boxpoints: 'outliers',
          line: { width: 1.5 },
          fillcolor: `${colors.teal}44`,
          offsetgroup: `pg_${binIdx}`,
        } as Plotly.Data);
      }
    });

    const layout: Partial<Plotly.Layout> = {
      paper_bgcolor: colors.surfaceDark,
      plot_bgcolor: colors.bg,
      font: { color: colors.textLow, family: 'Inter, sans-serif', size: 10 },
      height: 340,
      margin: { l: 60, r: 20, t: 30, b: 80 },
      xaxis: {
        gridcolor: colors.surfaceLight,
        title: { text: 'Coolant × Inlet Temperature', font: { size: 10 } },
      },
      yaxis: {
        gridcolor: colors.surfaceLight,
        zerolinecolor: colors.surfaceLight,
        title: { text: 'R_thermal (°C/W)', font: { size: 10 } },
      },
      boxmode: 'group',
      legend: { bgcolor: 'rgba(0,0,0,0)', font: { size: 10 } },
    };

    Plotly.newPlot(ref.current, traces, layout, { displayModeBar: false, responsive: true });
    return () => { if (ref.current) Plotly.purge(ref.current); };
  }, [dataset]);

  return <div ref={ref} style={{ width: '100%' }} />;
}
