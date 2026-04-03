import React, { useState } from 'react';
import { Box, Typography, Button } from '@mui/material';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import { colors } from '../../theme';
import CodeBlock from '../CodeBlock';
import StreamingLog from '../StreamingLog';
import TrainingLossPlot from '../plots/TrainingLossPlot';
import ParityPlots from '../plots/ParityPlots';
import ErrorDistribution from '../plots/ErrorDistribution';

const hyperparamsCode = `import luminary_sdk as lm

# DoMINO hyperparameters — Distance-based Multiscale
# Interpolation for Non-local Observations
job = lm.PhysicsAI.TrainingJob.create(
    dataset_id="ds-a8f3k2m9x1",
    architecture="DoMINO",
    hyperparameters={
        "epochs": 800,
        "batch_size": 64,
        "learning_rate": 3e-4,
        "lr_scheduler": "cosine_decay",
        "warmup_epochs": 0,
        "latent_dim": 256,
        "n_encoder_layers": 6,
        "n_decoder_layers": 4,
        "distance_scales": [0.5, 1.0, 2.0, 5.0],  # mm
        "multiscale_aggregation": "attention",
        "point_cloud_radius": 3.0,  # mm
        "dropout": 0.05,
        "weight_decay": 1e-4,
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
  '2026-04-02 10:32:00 - Submitting DoMINO training job...',
  '2026-04-02 10:32:05 - Training job submitted: tj-d8k2m4n7p3',
  '2026-04-02 10:32:05 - Resources: 12 CPUs (preprocessing), 8 GPUs (training), 8 GPUs (testing)',
  '2026-04-02 10:32:15 - Status: Acquiring resources...',
  '2026-04-02 10:32:45 - Status: Preprocessing data...',
  '2026-04-02 10:33:30 - Status: Epoch 10/800 | Loss: 0.7234 | Val Loss: 0.7891',
  '2026-04-02 10:33:35 - Status: Epoch 20/800 | Loss: 0.4521 | Val Loss: 0.5012',
  '2026-04-02 10:34:00 - Status: Epoch 50/800 | Loss: 0.2341 | Val Loss: 0.2687',
  '2026-04-02 10:34:30 - Status: Epoch 100/800 | Loss: 0.1123 | Val Loss: 0.1342',
  '2026-04-02 10:35:00 - Status: Epoch 200/800 | Loss: 0.0534 | Val Loss: 0.0621',
  '2026-04-02 10:35:30 - Status: Epoch 400/800 | Loss: 0.0287 | Val Loss: 0.0334',
  '2026-04-02 10:36:00 - Status: Epoch 600/800 | Loss: 0.0142 | Val Loss: 0.0189',
  '2026-04-02 10:36:30 - Status: Epoch 800/800 | Loss: 0.0098 | Val Loss: 0.0142',
  '2026-04-02 10:38:05 - Training complete. Model saved: model-domino-coldplate-v1',
  '2026-04-02 10:38:10 - Evaluating on test set...',
  '2026-04-02 10:38:30 - Evaluation complete.',
];

const dominoMetrics = {
  R_thermal: { r2: 0.952, mape: 3.8 },
  Tcase_max: { r2: 0.938, mape: 4.5 },
  flow_rate: { r2: 0.971, mape: 2.1 },
};

interface Cell5Props {
  completed: boolean;
  streaming: boolean;
  onSubmit: () => void;
  onStreamComplete: () => void;
}

export default function Cell5Domino({ completed, streaming, onSubmit, onStreamComplete }: Cell5Props) {
  return (
    <Box>
      <Typography sx={{ fontSize: 13, color: colors.textLow, mb: 2 }}>
        Train a DoMINO (Distance-based Multiscale Interpolation for Non-local Observations) surrogate model on the CHT dataset.
      </Typography>

      <CodeBlock code={hyperparamsCode} />

      <Box sx={{ mt: 2 }}>
        <Button
          variant="contained"
          startIcon={<RocketLaunchIcon />}
          onClick={onSubmit}
          disabled={streaming || completed}
          sx={{ fontSize: 13 }}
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
              DoMINO Training Loss
            </Typography>
            <TrainingLossPlot model="domino" />
          </Box>

          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 600, color: colors.textLow, mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              DoMINO Parity Plots
            </Typography>
            <ParityPlots metrics={dominoMetrics} modelColor={colors.primary} model="domino" />
          </Box>

          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 600, color: colors.textLow, mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              DoMINO Error Distribution
            </Typography>
            <ErrorDistribution metrics={dominoMetrics} modelColor={colors.primary} />
          </Box>
        </Box>
      )}
    </Box>
  );
}
