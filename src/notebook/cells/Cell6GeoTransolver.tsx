import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import { colors } from '../../theme';
import CodeBlock from '../CodeBlock';
import StreamingLog from '../StreamingLog';
import TrainingLossPlot from '../plots/TrainingLossPlot';
import ParityPlots from '../plots/ParityPlots';
import ErrorDistribution from '../plots/ErrorDistribution';

const hyperparamsCode = `import luminary_sdk as lm

# GeoTransolver hyperparameters — Geometry-aware
# Transformer for PDE solving on unstructured meshes
job = lm.PhysicsAI.TrainingJob.create(
    dataset_id="ds-a8f3k2m9x1",
    architecture="GeoTransolver",
    hyperparameters={
        "epochs": 600,
        "batch_size": 32,
        "learning_rate": 1e-4,
        "lr_scheduler": "cosine_annealing",
        "warmup_epochs": 20,
        "d_model": 512,
        "n_heads": 8,
        "n_encoder_layers": 8,
        "n_decoder_layers": 6,
        "geometry_encoder": "PointNet++",
        "geometry_latent_dim": 128,
        "cross_attention_layers": 4,
        "ffn_dim": 2048,
        "dropout": 0.03,
        "weight_decay": 5e-5,
        "gradient_clip_norm": 1.0,
        "train_split": 0.80,
        "val_split": 0.10,
        "test_split": 0.10,
    },
    resources={
        "cpu_cores": 12,    # preprocessing
        "gpu_count": 8,     # training
        "gpu_test": 8,      # testing
        "gpu_type": "A100-80GB",
    },
)
job.submit()
print(f"Training job submitted: {job.id}")`;

const logLines = [
  '2026-04-02 11:15:00 - Submitting GeoTransolver training job...',
  '2026-04-02 11:15:05 - Training job submitted: tj-g3t7k9m2p8',
  '2026-04-02 11:15:05 - Resources: 12 CPUs (preprocessing), 8 GPUs (training), 8 GPUs (testing)',
  '2026-04-02 11:15:15 - Status: Acquiring resources...',
  '2026-04-02 11:15:45 - Status: Preprocessing data...',
  '2026-04-02 11:16:00 - Status: Warmup phase (20 epochs)...',
  '2026-04-02 11:16:30 - Status: Epoch 20/600 | Loss: 0.5823 | Val Loss: 0.6012',
  '2026-04-02 11:17:00 - Status: Epoch 50/600 | Loss: 0.2834 | Val Loss: 0.2956',
  '2026-04-02 11:17:30 - Status: Epoch 100/600 | Loss: 0.0923 | Val Loss: 0.0978',
  '2026-04-02 11:18:00 - Status: Epoch 200/600 | Loss: 0.0312 | Val Loss: 0.0334',
  '2026-04-02 11:18:30 - Status: Epoch 400/600 | Loss: 0.0124 | Val Loss: 0.0138',
  '2026-04-02 11:19:00 - Status: Epoch 600/600 | Loss: 0.0076 | Val Loss: 0.0089',
  '2026-04-02 11:19:05 - Training complete. Model saved: model-geotransolver-coldplate-v1',
  '2026-04-02 11:19:10 - Evaluating on test set...',
  '2026-04-02 11:19:30 - Evaluation complete.',
];

const geoMetrics = {
  R_thermal: { r2: 0.974, mape: 1.9 },
  Tcase_max: { r2: 0.968, mape: 2.2 },
  flow_rate: { r2: 0.981, mape: 1.3 },
};

interface Cell6Props {
  completed: boolean;
  streaming: boolean;
  onSubmit: () => void;
  onStreamComplete: () => void;
}

export default function Cell6GeoTransolver({ completed, streaming, onSubmit, onStreamComplete }: Cell6Props) {
  return (
    <Box>
      <Typography sx={{ fontSize: 13, color: colors.textLow, mb: 2 }}>
        Train a GeoTransolver (Geometry-aware Transformer) model. Leverages attention over the mesh geometry for improved accuracy.
      </Typography>

      <CodeBlock code={hyperparamsCode} />

      <Box sx={{ mt: 2 }}>
        <Button
          variant="contained"
          startIcon={<RocketLaunchIcon />}
          onClick={onSubmit}
          disabled={streaming || completed}
          sx={{ fontSize: 13, background: `linear-gradient(135deg, #e056fd, #9f8efb)` }}
        >
          {completed ? 'Training Complete' : streaming ? 'Training...' : 'Submit Training Job'}
        </Button>
      </Box>

      {(streaming || completed) && (
        <Box sx={{ mt: 2 }}>
          <Typography sx={{ fontSize: 11, color: colors.textLow, mb: 1, fontFamily: "'Roboto Mono', monospace", textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Training Log
          </Typography>
          <StreamingLog
            lines={logLines}
            delayMs={100}
            onComplete={onStreamComplete}
            showProgress={streaming}
          />
        </Box>
      )}

      {completed && (
        <Box sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 600, color: colors.textLow, mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              GeoTransolver Training Loss
            </Typography>
            <TrainingLossPlot model="geotransolver" />
          </Box>

          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 600, color: colors.textLow, mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              GeoTransolver Parity Plots
            </Typography>
            <ParityPlots metrics={geoMetrics} modelColor={colors.orange} model="geotransolver" />
          </Box>

          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 600, color: colors.textLow, mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              GeoTransolver Error Distribution
            </Typography>
            <ErrorDistribution metrics={geoMetrics} modelColor={colors.orange} />
          </Box>
        </Box>
      )}
    </Box>
  );
}
