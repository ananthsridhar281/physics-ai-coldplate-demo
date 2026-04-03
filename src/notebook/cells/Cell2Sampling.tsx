import React, { useState } from 'react';
import { Box, Typography, LinearProgress } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { colors } from '../../theme';
import { DesignCase } from '../../types';

interface Cell2Props {
  completed: boolean;
  dataset: DesignCase[] | null;
  generating: boolean;
}

export default function Cell2Sampling({ completed, dataset, generating }: Cell2Props) {
  const validCount = dataset ? dataset.filter(d => d.valid).length : 0;
  const invalidCount = dataset ? dataset.length - validCount : 0;

  return (
    <Box>
      <Typography sx={{ fontSize: 13, color: colors.textLow, mb: 2 }}>
        Generate 500 design cases using Latin Hypercube Sampling. Rules: 60% DI water / 40% PG25, 70% Cu / 30% Al, 80% pressure-driven, 25–30% edge-biased cases.
      </Typography>

      <Box
        sx={{
          backgroundColor: '#0a0c0f',
          border: `1px solid ${colors.surfaceLight}`,
          borderRadius: '6px',
          p: 1.5,
          fontFamily: "'Roboto Mono', monospace",
          fontSize: 12,
          color: colors.textLow,
        }}
      >
        <Box sx={{ color: colors.primaryInteractive }}>{'# LHS Sampling Configuration'}</Box>
        <Box>{'n_cases = 500'}</Box>
        <Box>{'coolant_split = { DI_water: 0.60, PG25: 0.40 }'}</Box>
        <Box>{'material_split = { Cu: 0.70, Al: 0.30 }'}</Box>
        <Box>{'flow_mode_split = { pressure_driven: 0.80, flow_driven: 0.20 }'}</Box>
        <Box>{'edge_biased_fraction = 0.275  # high-stress corner cases'}</Box>
      </Box>

      {generating && (
        <Box sx={{ mt: 2 }}>
          <Typography sx={{ fontSize: 12, color: colors.textLow, mb: 1 }}>
            Generating 500 cases...
          </Typography>
          <LinearProgress
            sx={{
              borderRadius: 2,
              backgroundColor: colors.surfaceLight,
              '& .MuiLinearProgress-bar': {
                background: `linear-gradient(90deg, ${colors.primary}, ${colors.primaryInteractive})`,
              },
            }}
          />
        </Box>
      )}

      {completed && dataset && (
        <Box>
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
              ✓ Generated {validCount} valid cases, {invalidCount} invalid (velocity/thermal limits exceeded)
            </Typography>
          </Box>

          {/* Quick stats */}
          <Box sx={{ mt: 1.5, display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
            {[
              { label: 'DI Water', value: `${dataset.filter(d => d.coolant_family === 'DI_water').length}`, color: colors.teal },
              { label: 'PG25', value: `${dataset.filter(d => d.coolant_family === 'PG25').length}`, color: colors.orange },
              { label: 'Copper', value: `${dataset.filter(d => d.plate_material === 'Cu').length}`, color: colors.primary },
              { label: 'Aluminum', value: `${dataset.filter(d => d.plate_material === 'Al').length}`, color: colors.primaryInteractive },
            ].map(stat => (
              <Box
                key={stat.label}
                sx={{
                  px: 1.5, py: 0.5,
                  borderRadius: '4px',
                  backgroundColor: `${stat.color}18`,
                  border: `1px solid ${stat.color}44`,
                }}
              >
                <Typography sx={{ fontSize: 11, color: stat.color }}>
                  <strong>{stat.value}</strong> {stat.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      )}
    </Box>
  );
}
