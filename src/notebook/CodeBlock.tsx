import React from 'react';
import { Box, Typography } from '@mui/material';
import { colors } from '../theme';

interface CodeBlockProps {
  code: string;
  language?: string;
}

// Simple syntax highlighter for Python
function highlightPython(code: string): React.ReactNode[] {
  const keywords = ['import', 'from', 'as', 'def', 'class', 'return', 'if', 'else', 'elif', 'for', 'in', 'while', 'True', 'False', 'None', 'not', 'and', 'or', 'with', 'lambda', 'async', 'await'];
  const lines = code.split('\n');

  return lines.map((line, lineIdx) => {
    // Tokenize the line
    const parts: React.ReactNode[] = [];
    let remaining = line;
    let key = 0;

    // Handle comments
    const commentIdx = remaining.indexOf('#');
    if (commentIdx !== -1) {
      const before = remaining.slice(0, commentIdx);
      const comment = remaining.slice(commentIdx);
      remaining = before;
      if (before) {
        parts.push(...tokenize(before, keywords, lineIdx * 1000));
      }
      parts.push(
        <span key={`c${lineIdx}`} style={{ color: '#6b7685', fontStyle: 'italic' }}>{comment}</span>
      );
      return (
        <div key={lineIdx} style={{ minHeight: '1.5em' }}>
          {parts}
          {'\n'}
        </div>
      );
    }

    return (
      <div key={lineIdx} style={{ minHeight: '1.5em' }}>
        {tokenize(remaining, keywords, lineIdx * 1000)}
        {'\n'}
      </div>
    );
  });
}

function tokenize(text: string, keywords: string[], baseKey: number): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  // Match strings, numbers, keywords, identifiers
  const regex = /("""[\s\S]*?"""|'''[\s\S]*?'''|"[^"]*"|'[^']*'|\b\d+\.?\d*\b|\b[a-zA-Z_]\w*\b|[^\w\s]|\s+)/g;
  let match;
  let k = baseKey;

  while ((match = regex.exec(text)) !== null) {
    const token = match[0];
    if (keywords.includes(token)) {
      parts.push(<span key={k++} style={{ color: '#c792ea' }}>{token}</span>);
    } else if (token.startsWith('"') || token.startsWith("'")) {
      parts.push(<span key={k++} style={{ color: '#c3e88d' }}>{token}</span>);
    } else if (/^\d/.test(token)) {
      parts.push(<span key={k++} style={{ color: '#f78c6c' }}>{token}</span>);
    } else if (token === 'True' || token === 'False' || token === 'None') {
      parts.push(<span key={k++} style={{ color: '#ff5370' }}>{token}</span>);
    } else if (/^[A-Z][A-Z0-9_]+$/.test(token)) {
      // Constants
      parts.push(<span key={k++} style={{ color: '#f78c6c' }}>{token}</span>);
    } else if (/^[a-z_]\w*$/.test(token) && regex.source.includes('(')) {
      parts.push(<span key={k++} style={{ color: colors.textMedium }}>{token}</span>);
    } else {
      parts.push(<span key={k++} style={{ color: colors.textMedium }}>{token}</span>);
    }
  }
  return parts;
}

export default function CodeBlock({ code, language = 'python' }: CodeBlockProps) {
  return (
    <Box
      sx={{
        backgroundColor: '#0d1117',
        border: `1px solid ${colors.surfaceLight}`,
        borderRadius: '6px',
        overflow: 'hidden',
        fontFamily: "'Roboto Mono', monospace",
      }}
    >
      {/* Header bar */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2,
          py: 0.75,
          backgroundColor: '#161b22',
          borderBottom: `1px solid ${colors.surfaceLight}`,
        }}
      >
        <Box sx={{ display: 'flex', gap: 0.75 }}>
          <Box sx={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#ff5f57' }} />
          <Box sx={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#febc2e' }} />
          <Box sx={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#28c840' }} />
        </Box>
        <Typography sx={{ fontSize: 10, color: colors.textLow, fontFamily: "'Roboto Mono', monospace" }}>
          {language}
        </Typography>
      </Box>

      {/* Code */}
      <Box
        component="pre"
        sx={{
          p: 2,
          m: 0,
          overflowX: 'auto',
          fontSize: 12.5,
          lineHeight: 1.6,
          color: colors.textMedium,
          fontFamily: "'Roboto Mono', monospace",
          '& span': { fontFamily: 'inherit' },
        }}
      >
        {highlightPython(code)}
      </Box>
    </Box>
  );
}
