import React, { useEffect, useRef } from 'react';
import Plotly from 'plotly.js-dist-min';
import { DesignCase } from '../../types';
import { colors } from '../../theme';
import { pearsonCorrelation } from '../../data/generateDataset';

interface Props {
  dataset: DesignCase[];
}

export default function SensitivityHeatmap({ dataset }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const inputKeys: Array<{ key: keyof DesignCase; label: string }> = [
      { key: 'channel_width_mm', label: 'Channel Width' },
      { key: 'channel_height_mm', label: 'Channel Height' },
      { key: 'base_thickness_mm', label: 'Base Thickness' },
      { key: 'fin_thickness_mm', label: 'Fin Thickness' },
      { key: 'active_length_mm', label: 'Active Length' },
      { key: 'Tin_C', label: 'Inlet Temp' },
      { key: 'dP_plate_kPa', label: 'Pressure Drop' },
      { key: 'P_total_W', label: 'Total Power' },
      { key: 'TIM_thickness_um', label: 'TIM Thickness' },
      { key: 'TIM_k', label: 'TIM Conductivity' },
    ];

    const outputKeys: Array<{ key: keyof DesignCase; label: string }> = [
      { key: 'R_thermal_C_per_W', label: 'R_thermal' },
      { key: 'Tcase_max_C', label: 'Tcase_max' },
      { key: 'flow_rate_LPM', label: 'Flow Rate' },
      { key: 'pumping_power_W', label: 'Pump Power' },
    ];

    const zData: number[][] = [];
    outputKeys.forEach(out => {
      const row: number[] = [];
      const yVals = dataset.map(d => d[out.key] as number);
      inputKeys.forEach(inp => {
        const xVals = dataset.map(d => d[inp.key] as number);
        row.push(Math.round(pearsonCorrelation(xVals, yVals) * 100) / 100);
      });
      zData.push(row);
    });

    const textData = zData.map(row => row.map(v => v.toFixed(2)));

    const traces: Plotly.Data[] = [{
      type: 'heatmap',
      z: zData,
      x: inputKeys.map(k => k.label),
      y: outputKeys.map(k => k.label),
      colorscale: [
        [0, '#2196f3'],
        [0.5, '#ffffff'],
        [1, '#f44336'],
      ],
      zmid: 0,
      zmin: -1,
      zmax: 1,
      texttemplate: '%{z:.2f}',
      textfont: { size: 9, color: '#000' },
      hoverongaps: false,
      colorbar: {
        title: { text: 'Pearson r', font: { size: 10, color: colors.textLow } },
        tickfont: { size: 9, color: colors.textLow },
        len: 0.8,
      },
    } as Plotly.Data];

    const layout: Partial<Plotly.Layout> = {
      paper_bgcolor: colors.surfaceDark,
      plot_bgcolor: colors.surfaceDark,
      font: { color: colors.textLow, family: 'Inter, sans-serif', size: 10 },
      height: 300,
      margin: { l: 90, r: 80, t: 20, b: 100 },
      xaxis: { tickangle: -35, tickfont: { size: 9 } },
      yaxis: { tickfont: { size: 10 } },
    };

    Plotly.newPlot(ref.current, traces, layout, { displayModeBar: false, responsive: true });
    return () => { if (ref.current) Plotly.purge(ref.current); };
  }, [dataset]);

  return <div ref={ref} style={{ width: '100%' }} />;
}
