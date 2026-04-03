import React, { useEffect, useRef } from 'react';
import Plotly from 'plotly.js-dist-min';
import { DesignCase } from '../../types';
import { colors } from '../../theme';

interface PairPlotProps {
  dataset: DesignCase[];
}

export default function PairPlot({ dataset }: PairPlotProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const params = [
      { key: 'channel_width_mm' as keyof DesignCase, label: 'Channel Width (mm)' },
      { key: 'channel_height_mm' as keyof DesignCase, label: 'Channel Height (mm)' },
      { key: 'base_thickness_mm' as keyof DesignCase, label: 'Base Thickness (mm)' },
      { key: 'dP_plate_kPa' as keyof DesignCase, label: 'ΔP (kPa)' },
    ];

    const dims = params.map(p => ({
      label: p.label,
      values: dataset.map(d => d[p.key] as number),
    }));

    const traces: Plotly.Data[] = [{
      type: 'splom',
      dimensions: dims,
      marker: {
        color: dataset.map(d => d.coolant_family === 'DI_water' ? colors.primary : colors.teal),
        size: 3,
        opacity: 0.55,
        line: { width: 0 },
      },
      showupperhalf: false,
      diagonal: { visible: true },
    } as Plotly.Data];

    const layout: Partial<Plotly.Layout> = {
      paper_bgcolor: colors.surfaceDark,
      plot_bgcolor: colors.bg,
      font: { color: colors.textLow, family: 'Inter, sans-serif', size: 10 },
      height: 500,
      margin: { l: 80, r: 20, t: 30, b: 80 },
      dragmode: 'select',
    };

    Plotly.newPlot(ref.current, traces, layout, { displayModeBar: false, responsive: true });
    return () => { if (ref.current) Plotly.purge(ref.current); };
  }, [dataset]);

  return <div ref={ref} style={{ width: '100%' }} />;
}
