import React, { useState, createContext, useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { Box, AppBar, Toolbar, Typography, Button } from '@mui/material';
import { colors } from './theme';
import NotebookPage from './notebook/NotebookPage';
import InferencePage from './inference/InferencePage';
import { DesignCase } from './types';

interface AppContextType {
  dataset: DesignCase[] | null;
  setDataset: (d: DesignCase[]) => void;
  completedCells: Set<number>;
  markCellDone: (n: number) => void;
}

export const AppContext = createContext<AppContextType>({
  dataset: null,
  setDataset: () => {},
  completedCells: new Set(),
  markCellDone: () => {},
});

export function useAppContext() {
  return useContext(AppContext);
}

function NavBar() {
  const location = useLocation();
  const isNotebook = location.pathname === '/notebook';
  const isInference = location.pathname === '/inference';

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        backgroundColor: colors.surfaceDark,
        borderBottom: `1px solid ${colors.surfaceMedium}`,
        zIndex: 1300,
      }}
    >
      <Toolbar sx={{ gap: 3, minHeight: '56px !important' }}>
        {/* Logo */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: 4 }}>
          <Box
            sx={{
              width: 28, height: 28,
              borderRadius: '6px',
              background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryInteractive} 100%)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: 14, color: '#fff', flexShrink: 0,
            }}
          >
            L
          </Box>
          <Typography
            variant="h6"
            sx={{
              fontSize: 15, fontWeight: 600,
              color: colors.textHigh,
              letterSpacing: '-0.01em',
            }}
          >
            Luminary.ai
          </Typography>
        </Box>

        <Button
          component={Link}
          to="/notebook"
          size="small"
          sx={{
            color: isNotebook ? colors.primaryInteractive : colors.textLow,
            borderBottom: isNotebook ? `2px solid ${colors.primary}` : '2px solid transparent',
            borderRadius: 0,
            pb: 0.25,
            fontWeight: isNotebook ? 600 : 400,
            '&:hover': { color: colors.textHigh, backgroundColor: 'transparent' },
          }}
        >
          Workflow Notebook
        </Button>

        <Button
          component={Link}
          to="/inference"
          size="small"
          sx={{
            color: isInference ? colors.primaryInteractive : colors.textLow,
            borderBottom: isInference ? `2px solid ${colors.primary}` : '2px solid transparent',
            borderRadius: 0,
            pb: 0.25,
            fontWeight: isInference ? 600 : 400,
            '&:hover': { color: colors.textHigh, backgroundColor: 'transparent' },
          }}
        >
          Inference
        </Button>

        <Box sx={{ flex: 1 }} />

        <Typography sx={{ fontSize: 11, color: colors.textLow }}>
          Cold-Plate CHT Demo
        </Typography>
      </Toolbar>
    </AppBar>
  );
}

export default function App() {
  const [dataset, setDataset] = useState<DesignCase[] | null>(null);
  const [completedCells, setCompletedCells] = useState<Set<number>>(new Set());

  const markCellDone = (n: number) => {
    setCompletedCells(prev => new Set([...prev, n]));
  };

  return (
    <AppContext.Provider value={{ dataset, setDataset, completedCells, markCellDone }}>
      <BrowserRouter>
        <NavBar />
        <Box sx={{ pt: '56px', minHeight: '100vh', backgroundColor: colors.bg }}>
          <Routes>
            <Route path="/" element={<Navigate to="/notebook" replace />} />
            <Route path="/notebook" element={<NotebookPage />} />
            <Route path="/inference" element={<InferencePage />} />
          </Routes>
        </Box>
      </BrowserRouter>
    </AppContext.Provider>
  );
}
