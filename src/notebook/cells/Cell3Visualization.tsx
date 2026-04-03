import React from 'react';
import { Box, Typography } from '@mui/material';
import { colors } from '../../theme';
import { DesignCase } from '../../types';
import PairPlot from '../plots/PairPlot';
import OutputDistributions from '../plots/OutputDistributions';
import CorrelationScatter from '../plots/CorrelationScatter';
import CoolantComparison from '../plots/CoolantComparison';
import SensitivityHeatmap from '../plots/SensitivityHeatmap';

interface Cell3Props {
  completed: boolean;
  dataset: DesignCase[];
}

export default function Cell3Visualization({ completed, dataset }: Cell3Props) {
  return (
    <Box>
      <Typography sx={{ fontSize: 13, color: colors.textLow, mb: 2 }}>
        Explore the parameter space and output distributions across {dataset.length} generated cases.
      </Typography>

      {!completed && (
        <Box
          sx={{
            p: 3,
            borderRadius: '6px',
            border: `1px dashed ${colors.surfaceLight}`,
            textAlign: 'center',
          }}
        >
          <Typography sx={{ fontSize: 13, color: colors.textLow }}>
            Run this cell to generate 5 interactive charts
          </Typography>
        </Box>
      )}

      {completed && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 600, color: colors.textLow, mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Chart 1 — Parameter Pair Plot
            </Typography>
            <PairPlot dataset={dataset} />
          </Box>

          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 600, color: colors.textLow, mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Chart 2 — Output Distributions
            </Typography>
            <OutputDistributions dataset={dataset} />
          </Box>

          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 600, color: colors.textLow, mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Chart 3 — Output Correlation Scatter
            </Typography>
            <CorrelationScatter dataset={dataset} />
          </Box>

          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 600, color: colors.textLow, mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Chart 4 — Coolant Comparison
            </Typography>
            <CoolantComparison dataset={dataset} />
          </Box>

          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 600, color: colors.textLow, mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Chart 5 — Sensitivity Heatmap (Pearson r)
            </Typography>
            <SensitivityHeatmap dataset={dataset} />
          </Box>
        </Box>
      )}
    </Box>
  );
}
