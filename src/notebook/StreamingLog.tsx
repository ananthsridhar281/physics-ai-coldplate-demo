import React, { useEffect, useRef, useState } from 'react';
import { Box, LinearProgress } from '@mui/material';
import { colors } from '../theme';

interface StreamingLogProps {
  lines: string[];
  delayMs?: number;
  onComplete?: () => void;
  showProgress?: boolean;
}

export default function StreamingLog({ lines, delayMs = 150, onComplete, showProgress = false }: StreamingLogProps) {
  const [visibleLines, setVisibleLines] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef(false);

  useEffect(() => {
    doneRef.current = false;
    setVisibleLines([]);
    setProgress(0);

    let i = 0;
    const tick = () => {
      if (doneRef.current) return;
      if (i < lines.length) {
        const idx = i;
        setVisibleLines(prev => [...prev, lines[idx]]);
        setProgress(((idx + 1) / lines.length) * 100);
        i++;
        setTimeout(tick, delayMs);
      } else {
        if (onComplete) onComplete();
      }
    };

    const timeout = setTimeout(tick, 100);
    return () => {
      doneRef.current = true;
      clearTimeout(timeout);
    };
  }, [lines.join('|'), delayMs]);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [visibleLines]);

  return (
    <Box>
      {showProgress && (
        <Box sx={{ mb: 1 }}>
          <LinearProgress
            variant="determinate"
            value={progress}
            sx={{
              height: 4,
              borderRadius: 2,
              backgroundColor: colors.surfaceLight,
              '& .MuiLinearProgress-bar': {
                background: `linear-gradient(90deg, ${colors.primary}, ${colors.primaryInteractive})`,
                borderRadius: 2,
              },
            }}
          />
        </Box>
      )}
      <Box
        ref={containerRef}
        sx={{
          backgroundColor: '#0a0c0f',
          border: `1px solid ${colors.surfaceLight}`,
          borderRadius: '6px',
          p: 1.5,
          maxHeight: 280,
          overflowY: 'auto',
          fontFamily: "'Roboto Mono', monospace",
          fontSize: 12,
          lineHeight: 1.7,
        }}
      >
        {visibleLines.map((line, i) => {
          let color = colors.textLow;
          if (line.includes('Error') || line.includes('failed')) color = colors.red;
          else if (line.includes('complete') || line.includes('saved') || line.includes('created')) color = colors.green;
          else if (line.includes('Status:') || line.includes('Epoch')) color = colors.primaryInteractive;
          else if (line.includes('Submitting') || line.includes('Resources')) color = colors.teal;

          return (
            <Box key={i} sx={{ color, display: 'flex', gap: 1 }}>
              <span style={{ color: colors.surfaceLight, userSelect: 'none' }}>{'>'}</span>
              <span>{line}</span>
            </Box>
          );
        })}
        {visibleLines.length < lines.length && (
          <Box sx={{ color: colors.primary, display: 'flex', gap: 1 }}>
            <span style={{ color: colors.surfaceLight }}>{'>'}</span>
            <span className="cursor">_</span>
          </Box>
        )}
      </Box>
    </Box>
  );
}
