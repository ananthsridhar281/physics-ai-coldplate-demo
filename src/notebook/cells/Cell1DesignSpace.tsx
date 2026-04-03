import React from 'react';
import { Box, Typography, Grid, Chip } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { colors } from '../../theme';

const paramBlocks = [
  {
    title: 'Facility / Coolant',
    color: colors.primary,
    params: [
      { name: 'coolant_family', type: 'categorical', values: 'DI_water, PG25' },
      { name: 'Tin_C', type: 'continuous', values: '20–45 °C' },
      { name: 'dP_plate_kPa', type: 'continuous', values: '5–80 kPa' },
      { name: 'flow_mode', type: 'categorical', values: 'pressure_driven, flow_driven' },
    ],
  },
  {
    title: 'Device / Package',
    color: colors.teal,
    params: [
      { name: 'P_total_W', type: 'continuous', values: '8–60 W' },
      { name: 'source_footprint_x_mm', type: 'continuous', values: '3–20 mm' },
      { name: 'source_footprint_y_mm', type: 'continuous', values: '3–25 mm' },
      { name: 'TIM_thickness_um', type: 'continuous', values: '25–150 µm' },
      { name: 'TIM_k', type: 'continuous', values: '1.0–8.0 W/mK' },
    ],
  },
  {
    title: 'Cold-Plate Geometry',
    color: colors.orange,
    params: [
      { name: 'channel_width_mm', type: 'continuous', values: '0.10–0.80 mm' },
      { name: 'channel_height_mm', type: 'continuous', values: '0.20–1.50 mm' },
      { name: 'base_thickness_mm', type: 'continuous', values: '0.50–2.50 mm' },
      { name: 'fin_thickness_mm', type: 'continuous', values: '0.08–0.40 mm' },
      { name: 'active_length_mm', type: 'continuous', values: '6–35 mm' },
      { name: 'active_width_mm', type: 'continuous', values: '10–40 mm' },
    ],
  },
  {
    title: 'Material / Interface',
    color: '#e056fd',
    params: [
      { name: 'plate_material', type: 'categorical', values: 'Cu (385 W/mK), Al (205 W/mK)' },
      { name: 'n_channels', type: 'derived', values: 'floor(active_width / pitch)' },
      { name: 'path_count', type: 'derived', values: 'round(n_channels / 2)' },
      { name: 'h_conv', type: 'derived', values: 'f(Re, Nu, k_fluid) → 500–20000 W/m²K' },
    ],
  },
];

interface Cell1Props {
  completed: boolean;
}

export default function Cell1DesignSpace({ completed }: Cell1Props) {
  return (
    <Box>
      <Typography sx={{ fontSize: 13, color: colors.textLow, mb: 2 }}>
        Define the parameter space for the cold-plate CHT design-of-experiments. 28 parameters across 4 groups drive 500 simulation cases.
      </Typography>

      <Grid container spacing={1.5}>
        {paramBlocks.map((block) => (
          <Grid item xs={12} sm={6} key={block.title}>
            <Box
              sx={{
                border: `1px solid ${block.color}44`,
                borderRadius: '6px',
                overflow: 'hidden',
                height: '100%',
              }}
            >
              <Box
                sx={{
                  px: 1.5, py: 0.75,
                  backgroundColor: `${block.color}18`,
                  borderBottom: `1px solid ${block.color}44`,
                }}
              >
                <Typography sx={{ fontSize: 12, fontWeight: 600, color: block.color }}>
                  {block.title}
                </Typography>
              </Box>
              <Box sx={{ p: 1.25, backgroundColor: colors.surfaceDark }}>
                {block.params.map((p) => (
                  <Box
                    key={p.name}
                    sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', py: 0.4, gap: 1 }}
                  >
                    <Typography
                      sx={{
                        fontFamily: "'Roboto Mono', monospace",
                        fontSize: 11, color: colors.primaryInteractive,
                        flexShrink: 0,
                      }}
                    >
                      {p.name}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      <Chip
                        label={p.type}
                        size="small"
                        sx={{
                          fontSize: 9, height: 16,
                          backgroundColor: p.type === 'derived' ? '#ff9f1c22' : `${block.color}18`,
                          color: p.type === 'derived' ? colors.orange : block.color,
                          border: `1px solid ${p.type === 'derived' ? colors.orange : block.color}44`,
                        }}
                      />
                      <Typography sx={{ fontSize: 11, color: colors.textLow, textAlign: 'right' }}>
                        {p.values}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          </Grid>
        ))}
      </Grid>

      {completed && (
        <Box
          sx={{
            mt: 2,
            p: 1.5,
            borderRadius: '6px',
            backgroundColor: `${colors.green}18`,
            border: `1px solid ${colors.green}44`,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <CheckCircleIcon sx={{ color: colors.green, fontSize: 18 }} />
          <Typography sx={{ fontSize: 13, color: colors.green, fontWeight: 500 }}>
            ✓ Design space defined — 500 cases, 28 parameters
          </Typography>
        </Box>
      )}
    </Box>
  );
}
