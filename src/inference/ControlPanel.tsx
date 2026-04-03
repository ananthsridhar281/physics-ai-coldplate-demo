import React from 'react';
import {
  Box, Typography, Slider, Select, MenuItem, FormControl,
  InputLabel, Switch, FormControlLabel, Button, Divider, SelectChangeEvent,
} from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { colors } from '../theme';
import { InferenceParams } from '../types';

interface ControlPanelProps {
  params: InferenceParams;
  compareMode: boolean;
  onParamsChange: (p: InferenceParams) => void;
  onCompareModeChange: (v: boolean) => void;
  onRun: () => void;
  running: boolean;
}

function SliderRow({
  label, value, min, max, step, unit, onChange,
}: {
  label: string; value: number; min: number; max: number; step: number; unit: string;
  onChange: (v: number) => void;
}) {
  return (
    <Box sx={{ mb: 1.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.25 }}>
        <Typography sx={{ fontSize: 11, color: colors.textLow }}>{label}</Typography>
        <Typography sx={{ fontSize: 11, fontWeight: 600, color: colors.primaryInteractive, fontFamily: "'Roboto Mono', monospace" }}>
          {value}{unit}
        </Typography>
      </Box>
      <Slider
        size="small"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(_, v) => onChange(v as number)}
        sx={{ py: 0.5 }}
      />
    </Box>
  );
}

export default function ControlPanel({
  params, compareMode, onParamsChange, onCompareModeChange, onRun, running,
}: ControlPanelProps) {
  const update = (key: keyof InferenceParams, value: unknown) => {
    onParamsChange({ ...params, [key]: value });
  };

  return (
    <Box
      sx={{
        width: 300,
        flexShrink: 0,
        backgroundColor: colors.surfaceDark,
        borderRight: `1px solid ${colors.surfaceMedium}`,
        p: 2.5,
        display: 'flex',
        flexDirection: 'column',
        gap: 0,
        overflowY: 'auto',
        height: '100%',
      }}
    >
      <Typography variant="h6" sx={{ fontSize: 14, fontWeight: 700, color: colors.textHigh, mb: 2 }}>
        Design Parameters
      </Typography>

      {/* Geometry */}
      <Typography sx={{ fontSize: 10, fontWeight: 600, color: colors.primary, textTransform: 'uppercase', letterSpacing: '0.08em', mb: 1 }}>
        Channel Geometry
      </Typography>

      <SliderRow label="Channel Width" value={params.channel_width_mm} min={0.10} max={0.80} step={0.05} unit=" mm"
        onChange={v => update('channel_width_mm', v)} />
      <SliderRow label="Channel Height" value={params.channel_height_mm} min={0.20} max={1.50} step={0.10} unit=" mm"
        onChange={v => update('channel_height_mm', v)} />
      <SliderRow label="Base Thickness" value={params.base_thickness_mm} min={0.50} max={2.50} step={0.10} unit=" mm"
        onChange={v => update('base_thickness_mm', v)} />
      <SliderRow label="Fin Thickness" value={params.fin_thickness_mm} min={0.08} max={0.40} step={0.02} unit=" mm"
        onChange={v => update('fin_thickness_mm', v)} />
      <SliderRow label="Active Length" value={params.active_length_mm} min={6} max={35} step={1} unit=" mm"
        onChange={v => update('active_length_mm', v)} />

      <Divider sx={{ my: 1.5 }} />

      {/* Materials */}
      <Typography sx={{ fontSize: 10, fontWeight: 600, color: colors.teal, textTransform: 'uppercase', letterSpacing: '0.08em', mb: 1.5 }}>
        Materials
      </Typography>

      <FormControl size="small" fullWidth sx={{ mb: 1.5 }}>
        <InputLabel sx={{ fontSize: 12 }}>Coolant</InputLabel>
        <Select
          value={params.coolant}
          label="Coolant"
          onChange={(e: SelectChangeEvent) => update('coolant', e.target.value as InferenceParams['coolant'])}
          sx={{ fontSize: 12 }}
        >
          <MenuItem value="DI_water" sx={{ fontSize: 12 }}>DI Water</MenuItem>
          <MenuItem value="PG25" sx={{ fontSize: 12 }}>PG25 (25% Propylene Glycol)</MenuItem>
        </Select>
      </FormControl>

      <FormControl size="small" fullWidth sx={{ mb: 1.5 }}>
        <InputLabel sx={{ fontSize: 12 }}>Plate Material</InputLabel>
        <Select
          value={params.plate_material}
          label="Plate Material"
          onChange={(e: SelectChangeEvent) => update('plate_material', e.target.value as InferenceParams['plate_material'])}
          sx={{ fontSize: 12 }}
        >
          <MenuItem value="Cu" sx={{ fontSize: 12 }}>Copper (385 W/mK)</MenuItem>
          <MenuItem value="Al" sx={{ fontSize: 12 }}>Aluminum (205 W/mK)</MenuItem>
        </Select>
      </FormControl>

      <Divider sx={{ my: 1.5 }} />

      {/* Boundary Conditions */}
      <Typography sx={{ fontSize: 10, fontWeight: 600, color: colors.orange, textTransform: 'uppercase', letterSpacing: '0.08em', mb: 1 }}>
        Boundary Conditions
      </Typography>

      <SliderRow label="Inlet Temperature" value={params.Tin_C} min={20} max={45} step={1} unit="°C"
        onChange={v => update('Tin_C', v)} />
      <SliderRow label="Pressure Drop" value={params.dP_plate_kPa} min={5} max={60} step={1} unit=" kPa"
        onChange={v => update('dP_plate_kPa', v)} />
      <SliderRow label="Total Power" value={params.P_total_W} min={8} max={40} step={0.5} unit=" W"
        onChange={v => update('P_total_W', v)} />

      <Divider sx={{ my: 1.5 }} />

      {/* Compare toggle */}
      <FormControlLabel
        control={
          <Switch
            size="small"
            checked={compareMode}
            onChange={(e) => onCompareModeChange(e.target.checked)}
          />
        }
        label={
          <Typography sx={{ fontSize: 12, color: colors.textLow }}>
            Compare Architectures
          </Typography>
        }
        sx={{ mb: 2 }}
      />

      {/* Run button */}
      <Button
        variant="contained"
        fullWidth
        size="large"
        startIcon={<PlayArrowIcon />}
        onClick={onRun}
        disabled={running}
        sx={{
          py: 1.5,
          fontSize: 14,
          fontWeight: 600,
          mt: 'auto',
        }}
      >
        {running ? 'Running Inference...' : 'Run Inference'}
      </Button>
    </Box>
  );
}
