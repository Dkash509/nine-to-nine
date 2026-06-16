export const colors = {
  primary: '#FF6B1A',
  primaryDark: '#D14A00',
  primaryLight: '#FFE6D1',
  primarySoft: '#FFF3E8',
  accent: '#FFB347',
  white: '#FFFFFF',
  bg: '#FFFBF7',
  surface: '#FFFFFF',
  border: '#F2E4D6',
  text: '#1A1209',
  textMuted: '#7A6A57',
  textSubtle: '#A8957F',
  success: '#1FA971',
  warning: '#F2B029',
  danger: '#E4422C',
  shadow: 'rgba(255, 107, 26, 0.15)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
  pill: 999,
};

export const font = {
  family: undefined as undefined,
  weight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    black: '900' as const,
  },
  size: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    xxl: 26,
    xxxl: 32,
    display: 40,
  },
};

export const shadow = {
  card: {
    shadowColor: '#FF6B1A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  raised: {
    shadowColor: '#1A1209',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
};

export const ZMW = (n: number) =>
  'K' + n.toLocaleString('en-ZM', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
