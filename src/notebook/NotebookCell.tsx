import React, { useState } from 'react';
import { Box, Button, Typography, Collapse, Chip } from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import LockIcon from '@mui/icons-material/Lock';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { colors } from '../theme';

interface NotebookCellProps {
  cellNumber: number;
  title: string;
  locked: boolean;
  completed: boolean;
  onRun: () => Promise<void> | void;
  children: React.ReactNode;
  output?: React.ReactNode;
  running?: boolean;
}

export default function NotebookCell({
  cellNumber,
  title,
  locked,
  completed,
  onRun,
  children,
  output,
  running = false,
}: NotebookCellProps) {
  const [isRunning, setIsRunning] = useState(false);

  const handleRun = async () => {
    if (locked || isRunning) return;
    setIsRunning(true);
    await onRun();
    setIsRunning(false);
  };

  return (
    <Box
      sx={{
        border: `1px solid ${completed ? colors.primary + '44' : locked ? colors.surfaceMedium : colors.surfaceLight}`,
        borderRadius: '8px',
        overflow: 'hidden',
        mb: 2,
        opacity: locked ? 0.55 : 1,
        transition: 'opacity 0.3s, border-color 0.3s',
      }}
    >
      {/* Cell header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 2,
          py: 1.25,
          backgroundColor: colors.surfaceDark,
          borderBottom: `1px solid ${colors.surfaceMedium}`,
        }}
      >
        <Typography
          sx={{
            fontFamily: "'Roboto Mono', monospace",
            fontSize: 11,
            color: colors.textLow,
            backgroundColor: colors.surfaceMedium,
            px: 1, py: 0.25, borderRadius: '4px',
            minWidth: 28, textAlign: 'center',
          }}
        >
          [{cellNumber}]
        </Typography>

        <Typography sx={{ fontWeight: 600, fontSize: 13, color: colors.textHigh, flex: 1 }}>
          {title}
        </Typography>

        {completed && (
          <Chip
            icon={<CheckCircleIcon sx={{ fontSize: 14, color: `${colors.green} !important` }} />}
            label="Complete"
            size="small"
            sx={{
              fontSize: 11, height: 22,
              backgroundColor: `${colors.green}18`,
              color: colors.green,
              border: `1px solid ${colors.green}44`,
            }}
          />
        )}

        {locked ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: colors.textLow }}>
            <LockIcon sx={{ fontSize: 14 }} />
            <Typography sx={{ fontSize: 11 }}>Run previous cell first</Typography>
          </Box>
        ) : (
          <Button
            size="small"
            variant="contained"
            startIcon={<PlayArrowIcon sx={{ fontSize: 14 }} />}
            onClick={handleRun}
            disabled={isRunning || running}
            sx={{
              fontSize: 12, py: 0.5, px: 1.5, minWidth: 0,
              background: completed
                ? `${colors.surfaceLight}`
                : `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryInteractive} 100%)`,
              color: completed ? colors.textLow : '#fff',
              '&:hover': {
                background: completed
                  ? colors.surfaceLight
                  : `linear-gradient(135deg, #5a45d0 0%, #8d7df0 100%)`,
              },
            }}
          >
            {isRunning ? 'Running...' : completed ? 'Re-run' : 'Run'}
          </Button>
        )}
      </Box>

      {/* Cell body */}
      <Box sx={{ backgroundColor: colors.bg, p: 2 }}>
        {children}
      </Box>

      {/* Output area */}
      {output && (
        <Collapse in={true}>
          <Box
            sx={{
              backgroundColor: colors.surfaceDark,
              borderTop: `1px solid ${colors.surfaceMedium}`,
              p: 2,
            }}
          >
            {output}
          </Box>
        </Collapse>
      )}
    </Box>
  );
}
