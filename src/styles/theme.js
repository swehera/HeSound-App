export const COLORS = {
  primary: '#6C63FF',
  primaryDark: '#4B44CC',
  primaryLight: '#8F89FF',
  secondary: '#FF6584',
  accent: '#43E97B',

  background: '#0F0F1A',
  backgroundSecondary: '#1A1A2E',
  backgroundCard: '#16213E',
  backgroundElevated: '#1F1F35',

  surface: '#1E1E30',
  surfaceLight: '#2A2A40',

  text: '#FFFFFF',
  textSecondary: '#B0B0C8',
  textMuted: '#6B6B8A',
  textDisabled: '#454560',

  border: '#2A2A45',
  borderLight: '#353550',

  success: '#43E97B',
  error: '#FF5252',
  warning: '#FFB300',
  info: '#40C4FF',

  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',

  gradientStart: '#6C63FF',
  gradientEnd: '#FF6584',

  playerBg: '#12122A',
  waveform: '#6C63FF',
  waveformBg: '#2A2A45',
};

export const FONTS = {
  regular: 'System',
  medium: 'System',
  semiBold: 'System',
  bold: 'System',
  light: 'System',
};

export const FONT_SIZES = {
  xs: 10,
  sm: 12,
  base: 14,
  md: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 28,
  '4xl': 32,
  '5xl': 40,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
};

export const BORDER_RADIUS = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  '2xl': 24,
  full: 9999,
};

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#6C63FF',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  lg: {
    shadowColor: '#6C63FF',
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
};

const theme = {COLORS, FONTS, FONT_SIZES, SPACING, BORDER_RADIUS, SHADOWS};
export default theme;
