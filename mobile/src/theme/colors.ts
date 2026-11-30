export const colors = {
  // Brand Primary & Accents
  primary: '#148DD1', // Primary Blue
  primaryDark: '#075C91', // Deep Blue
  primaryLight: '#EAF6FF', // Light Blue Surface
  accent: '#8ADBC5', // Mint Green
  accentSoft: '#E4F8F1', // Soft Mint Background

  // Neutral & Surfaces
  white: '#FFFFFF',
  background: '#FFFFFF',
  surface: '#F7FBFF',
  surfaceSecondary: '#EEF6FB',
  card: '#FFFFFF',
  border: '#DCEAF2',
  borderFocus: '#148DD1',

  // Typography
  textPrimary: '#183247',
  textSecondary: '#718294',
  textMuted: '#9CB0C3',
  textInverse: '#FFFFFF',

  // Status & Feedback
  success: '#299E75',
  successSoft: '#E4F8F1',
  warning: '#EDAA47',
  warningSoft: '#FFF6E8',
  error: '#D95365',
  errorSoft: '#FDF1F2',
  info: '#148DD1',
  infoSoft: '#EAF6FF',

  // Interactive
  overlay: 'rgba(7, 92, 145, 0.4)',
  shadow: '#075C91',
} as const;

export type ColorTokens = typeof colors;
