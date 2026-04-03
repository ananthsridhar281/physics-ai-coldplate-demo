import React from 'react';
import { Box, Typography } from '@mui/material';
import { colors } from '../../theme';
import CodeBlock from '../CodeBlock';
import StreamingLog from '../StreamingLog';

const sdkCode = `import luminary_sdk as lm

# Connect to project
project = lm.Project.get("p-coldplate-demo-2026")

# Fetch all simulation runs
runs = project.simulation_runs.list(
    status=["completed", "failed", "canceled"],
    tags=["cht", "cold-plate", "straight-fin"]
)
print(f"Found {runs.completed_count} completed simulations "
      f"out of {runs.total_count} total "
      f"({runs.failed_count + runs.canceled_count} failed/canceled)")

# Build case list with input parameters
cases = []
for run in runs.completed:
    params = run.inputs.get_scalar_parameters([
        "channel_width_mm", "channel_height_mm",
        "base_thickness_mm", "dP_plate_kPa",
        "coolant_family", "plate_material",
        "Tin_C", "P_total_W",
    ])
    cases.append({"run_id": run.id, **params})
print(f"Building case list with parameters...")

# Create Physics AI dataset
dataset = lm.PhysicsAI.Dataset.create(
    project=project,
    name="coldplate-straight-fin-v1",
    cases=cases,
    surface_fields=["pressure", "temperature",
                    "wall_shear_stress", "heat_flux"],
    exclude_surfaces=["Farfield", "Symmetry"],
    scalar_outputs=["R_thermal_C_per_W",
                    "Tcase_max_C", "flow_rate_LPM"],
)
print(f"Dataset created: {dataset.id}")
print(f"{dataset.case_count} cases, "
      f"{dataset.field_count} surface fields, "
      f"{dataset.scalar_count} scalar parameters")`;

const logLines = [
  '2026-04-02 10:23:15 - Connecting to project p-coldplate-demo-2026...',
  '2026-04-02 10:23:16 - Found 487 completed simulations out of 500 total (13 failed/canceled)',
  '2026-04-02 10:23:17 - Building case list with parameters...',
  '2026-04-02 10:23:45 - Creating dataset \'coldplate-straight-fin-v1\'...',
  '2026-04-02 10:24:02 - Exporting surface fields: pressure, temperature, wall_shear_stress, heat_flux',
  '2026-04-02 10:24:02 - Excluding surfaces: Farfield, Symmetry',
  '2026-04-02 10:25:30 - Dataset created: ds-a8f3k2m9x1',
  '2026-04-02 10:25:30 - 487 cases, 4 surface fields, 3 scalar parameters',
];

interface Cell4Props {
  completed: boolean;
  streaming: boolean;
  onStreamComplete: () => void;
}

export default function Cell4Dataset({ completed, streaming, onStreamComplete }: Cell4Props) {
  return (
    <Box>
      <Typography sx={{ fontSize: 13, color: colors.textLow, mb: 2 }}>
        Use the Luminary SDK to connect to the project, fetch completed simulation runs, and package them into a Physics AI training dataset.
      </Typography>

      <CodeBlock code={sdkCode} />

      {(streaming || completed) && (
        <Box sx={{ mt: 2 }}>
          <Typography sx={{ fontSize: 11, color: colors.textLow, mb: 1, fontFamily: "'Roboto Mono', monospace", textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Output
          </Typography>
          <StreamingLog
            lines={logLines}
            delayMs={150}
            onComplete={onStreamComplete}
          />
        </Box>
      )}
    </Box>
  );
}
