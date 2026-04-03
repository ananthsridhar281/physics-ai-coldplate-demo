import React, { useEffect, useRef } from 'react';
import Plotly from 'plotly.js-dist-min';
import { DesignCase } from '../../types';
import { colors } from '../../theme';

interface Props {
  dataset: DesignCase[];
}

export default function CorrelationScatter({ dataset }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const diWater = dataset.filter(d => d.coolant_family === 'DI_water');
    const pg25 = dataset.filter(d => d.coolant_family === 'PG25');

    const subplots: Array<{
      xKey: keyof DesignCase; yKey: keyof DesignCase;
      xLabel: string; yLabel: string;
      xaxis: string; yaxis: string;
    }> = [
      { xKey: 'R_thermal_C_per_W', yKey: 'Tcase_max_C', xLabel: 'R_thermal (°C/W)', yLabel: 'Tcase_max (°C)', xaxis: 'x1', yaxis: 'y1' },
      { xKey: 'R_thermal_C_per_W', yKey: 'flow_rate_LPM', xLabel: 'R_thermal (°C/W)', yLabel: 'Flow Rate (LPM)', xaxis: 'x2', yaxis: 'y2' },
      { xKey: 'Tcase_max_C', yKey: 'flow_rate_LPM', xLabel: 'Tcase_max (°C)', yLabel: 'Flow Rate (LPM)', xaxis: 'x3', yaxis: 'y3' },
    ];

    const traces: Plotly.Data[] = [];

    subplots.forEach((sp, idx) => {
      traces.push({
        x: diWater.map(d => d[sp.xKey] as number),
        y: diWater.map(d => d[sp.yKey] as number),
        type: 'scatter', mode: 'markers',
        marker: { color: colors.primary, size: 3, opacity: 0.55 },
        name: idx === 0 ? 'DI Water' : undefined,
        showlegend: idx === 0,
        xaxis: sp.xaxis, yaxis: sp.yaxis,
      });
      traces.push({
        x: pg25.map(d => d[sp.xKey] as number),
        y: pg25.map(d => d[sp.yKey] as number),
        type: 'scatter', mode: 'markers',
        marker: { color: colors.teal, size: 3, opacity: 0.55 },
        name: idx === 0 ? 'PG25' : undefined,
        showlegend: idx === 0,
        xaxis: sp.xaxis, yaxis: sp.yaxis,
      });
    });

    const axisStyle = {
      gridcolor: colors.surfaceLight,
      zerolinecolor: colors.surfaceLight,
    };

    const layout: Partial<Plotly.Layout> = {
      paper_bgcolor: colors.surfaceDark,
      plot_bgcolor: colors.bg,
      font: { color: colors.textLow, family: 'Inter, sans-serif', size: 10 },
      height: 300,
      margin: { l: 55, r: 20, t: 30, b: 55 },
      grid: { rows: 1, columns: 3, pattern: 'independent' },
      xaxis: { ...axisStyle, title: { text: 'R_thermal (°C/W)', font: { size: 10 } } },
      xaxis2: { ...axisStyle, title: { text: 'R_thermal (°C/W)', font: { size: 10 } } },
      xaxis3: { ...axisStyle, title: { text: 'Tcase_max (°C)', font: { size: 10 } } },
      yaxis: { ...axisStyle, title: { text: 'Tcase_max (°C)', font: { size: 10 } } },
      yaxis2: { ...axisStyle, title: { text: 'Flow Rate (LPM)', font: { size: 10 } } },
      yaxis3: { ...axisStyle, title: { text: 'Flow Rate (LPM)', font: { size: 10 } } },
      legend: { x: 0.35, y: 1.12, orientation: 'h', bgcolor: 'rgba(0,0,0,0)', font: { size: 10 } },
    };

    Plotly.newPlot(ref.current, traces, layout, { displayModeBar: false, responsive: true });
    return () => { if (ref.current) Plotly.purge(ref.current); };
  }, [dataset]);

  return <div ref={ref} style={{ width: '100%' }} />;
}
