import { createTheme } from '@mui/material/styles';

export const colors = {
  bg: '#0f1215',
  surfaceDark: '#18191e',
  surfaceMedium: '#2a2b30',
  surfaceLight: '#343539',
  textHigh: '#f4f4f7',
  textMedium: '#e8e8eb',
  textLow: '#c7c7ca',
  primary: '#6e56e6',
  primaryInteractive: '#9f8efb',
  border: '#bebec1',
  teal: '#2ec4b6',
  orange: '#ff9f1c',
  green: '#4caf50',
  amber: '#ff9800',
  red: '#f44336',
};

export const theme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: colors.bg,
      paper: colors.surfaceDark,
    },
    primary: {
      main: colors.primary,
      light: colors.primaryInteractive,
    },
    text: {
      primary: colors.textHigh,
      secondary: colors.textLow,
    },
    divider: '#2a2b30',
  },
  typography: {
    fontFamily: "'Inter', sans-serif",
    h1: { fontWeight: 700 },
    h2: { fontWeight: 600 },
    h3: { fontWeight: 600 },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          borderRadius: 6,
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #6e56e6 0%, #9f8efb 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #5a45d0 0%, #8d7df0 100%)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: colors.surfaceDark,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: colors.surfaceDark,
          border: `1px solid ${colors.surfaceMedium}`,
        },
      },
    },
    MuiSlider: {
      styleOverrides: {
        root: { color: colors.primary },
        thumb: {
          '&:hover, &.Mui-focusVisible': {
            boxShadow: `0 0 0 8px ${colors.primary}33`,
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          backgroundColor: colors.surfaceMedium,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: colors.surfaceMedium,
          '& fieldset': { borderColor: colors.surfaceLight },
          '&:hover fieldset': { borderColor: colors.primary },
          '&.Mui-focused fieldset': { borderColor: colors.primary },
        },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        switchBase: {
          '&.Mui-checked': {
            color: colors.primaryInteractive,
            '& + .MuiSwitch-track': {
              backgroundColor: colors.primary,
            },
          },
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: { borderColor: colors.surfaceMedium },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontFamily: "'Inter', sans-serif" },
      },
    },
  },
});
