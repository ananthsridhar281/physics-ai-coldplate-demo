import React from 'react';
import { Box, Typography, CircularProgress, Divider } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CancelIcon from '@mui/icons-material/Cancel';
import { colors } from '../theme';
import { InferenceResult } from '../types';

interface ResultCardProps {
  label: string;
  value: string;
  accent?: boolean;
  unit?: string;
}

function ResultCard({ label, value, accent, unit }: ResultCardProps) {
  return (
    <Box
      sx={{
        p: 1.5,
        borderRadius: '6px',
        backgroundColor: colors.surfaceMedium,
        border: `1px solid ${accent ? colors.primary + '44' : colors.surfaceLight}`,
      }}
    >
      <Typography sx={{ fontSize: 10, color: colors.textLow, mb: 0.25, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        {label}
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.5 }}>
        <Typography
          sx={{
            fontSize: accent ? 24 : 18,
            fontWeight: 700,
            fontFamily: "'Roboto Mono', monospace",
            color: accent ? colors.primary : colors.textHigh,
          }}
        >
          {value}
        </Typography>
        {unit && (
          <Typography sx={{ fontSize: 11, color: colors.textLow }}>
            {unit}
          </Typography>
        )}
      </Box>
    </Box>
  );
}

function StatusBadge({ result }: { result: InferenceResult }) {
  if (!result.valid) {
    const isVelocity = result.max_velocity_m_s > 1.5;
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          p: 1.25,
          borderRadius: '6px',
          backgroundColor: isVelocity ? `${colors.amber}18` : `${colors.red}18`,
          border: `1px solid ${isVelocity ? colors.amber : colors.red}44`,
        }}
      >
        {isVelocity ? (
          <WarningAmberIcon sx={{ color: colors.amber, fontSize: 16 }} />
        ) : (
          <CancelIcon sx={{ color: colors.red, fontSize: 16 }} />
        )}
        <Typography sx={{ fontSize: 12, color: isVelocity ? colors.amber : colors.red, fontWeight: 500 }}>
          {result.validationMessage}
        </Typography>
      </Box>
    );
  }
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        p: 1.25,
        borderRadius: '6px',
        backgroundColor: `${colors.green}18`,
        border: `1px solid ${colors.green}44`,
      }}
    >
      <CheckCircleIcon sx={{ color: colors.green, fontSize: 16 }} />
      <Typography sx={{ fontSize: 12, color: colors.green, fontWeight: 500 }}>
        {result.validationMessage}
      </Typography>
    </Box>
  );
}

interface ResultsPanelProps {
  loading: boolean;
  dominoResult: InferenceResult | null;
  geoResult: InferenceResult | null;
  compareMode: boolean;
}

function SingleResults({ result, label, color }: { result: InferenceResult; label?: string; color?: string }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      {label && (
        <Typography sx={{ fontSize: 11, fontWeight: 600, color: color || colors.primary, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {label}
        </Typography>
      )}
      <ResultCard label="Thermal Resistance" value={result.R_thermal_C_per_W.toFixed(3)} unit="°C/W" accent />
      <ResultCard label="Max Case Temp" value={result.Tcase_max_C.toFixed(1)} unit="°C" />
      <ResultCard label="Flow Rate" value={result.flow_rate_LPM.toFixed(3)} unit="LPM" />
      <ResultCard label="Pumping Power" value={result.pumping_power_W.toFixed(3)} unit="W" />
      <ResultCard label="Max Velocity" value={result.max_velocity_m_s.toFixed(3)} unit="m/s" />
      <ResultCard label="Inference Time" value={`~${result.inferenceTime}s`} />
      <StatusBadge result={result} />
    </Box>
  );
}

export default function ResultsPanel({ loading, dominoResult, geoResult, compareMode }: ResultsPanelProps) {
  return (
    <Box
      sx={{
        width: 280,
        flexShrink: 0,
        backgroundColor: colors.surfaceDark,
        borderLeft: `1px solid ${colors.surfaceMedium}`,
        p: 2.5,
        overflowY: 'auto',
        height: '100%',
      }}
    >
      <Typography variant="h6" sx={{ fontSize: 14, fontWeight: 700, color: colors.textHigh, mb: 2 }}>
        Predicted Performance
      </Typography>

      {loading && (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, py: 6 }}>
          <CircularProgress size={32} sx={{ color: colors.primary }} />
          <Typography sx={{ fontSize: 12, color: colors.textLow }}>Running inference...</Typography>
        </Box>
      )}

      {!loading && !dominoResult && (
        <Box sx={{ py: 4, textAlign: 'center' }}>
          <Typography sx={{ fontSize: 12, color: colors.textLow }}>
            Run inference to see results
          </Typography>
        </Box>
      )}

      {!loading && dominoResult && !compareMode && (
        <SingleResults result={dominoResult} />
      )}

      {!loading && dominoResult && geoResult && compareMode && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Box sx={{ flex: 1 }}>
              <SingleResults result={dominoResult} label="DoMINO" color={colors.primary} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <SingleResults result={geoResult} label="GeoTransolver" color={colors.orange} />
            </Box>
          </Box>

          <Divider />

          {/* Comparison table */}
          <Box>
            <Typography sx={{ fontSize: 11, fontWeight: 600, color: colors.textLow, mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Difference
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {[
                { label: 'R_thermal', domino: dominoResult.R_thermal_C_per_W, geo: geoResult.R_thermal_C_per_W },
                { label: 'Tcase_max', domino: dominoResult.Tcase_max_C, geo: geoResult.Tcase_max_C },
                { label: 'Flow Rate', domino: dominoResult.flow_rate_LPM, geo: geoResult.flow_rate_LPM },
              ].map(row => {
                const diff = Math.abs(row.domino - row.geo) / Math.max(Math.abs(row.domino), 0.001) * 100;
                return (
                  <Box
                    key={row.label}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      py: 0.5,
                      px: 1,
                      backgroundColor: colors.surfaceMedium,
                      borderRadius: '4px',
                    }}
                  >
                    <Typography sx={{ fontSize: 10, color: colors.textLow }}>{row.label}</Typography>
                    <Typography sx={{ fontSize: 10, fontFamily: "'Roboto Mono', monospace", color: colors.primaryInteractive }}>
                      {diff.toFixed(1)}%
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
}
