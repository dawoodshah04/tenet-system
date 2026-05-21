// Auto-generated theme for {{APP_NAME}}
export const COLORS = {
  primary:        '{{PRIMARY_COLOR}}',
  secondary:      '{{SECONDARY_COLOR}}',
  accent:         '{{ACCENT_COLOR}}',

  // Backgrounds
  background:     '#0D1B0D',
  surface:        '#111F11',
  surfaceElevated:'#172317',
  card:           '#1A2E1A',

  // Text
  textPrimary:    '#F5F5F0',
  textSecondary:  '#A8B8A8',
  textMuted:      '#6B7C6B',
  textArabic:     '#FAFAF5',
  textUrdu:       '#E8E8E0',

  // UI
  border:         '#2A3D2A',
  divider:        '#1E2E1E',
  overlay:        'rgba(0,0,0,0.7)',
  shadow:         'rgba(0,0,0,0.4)',

  // Status
  success:        '#4CAF50',
  warning:        '#FF9800',
  error:          '#F44336',

  // Misc
  white:          '#FFFFFF',
  black:          '#000000',
  transparent:    'transparent',
};

export const FONTS = {
  arabic: '{{FONT_FAMILY}}, serif',
  urdu:   'Noto Nastaliq Urdu, serif',
  ui:     'Inter, system-ui, sans-serif',
};

export const RADIUS = {
  sm:  Math.round({{BORDER_RADIUS}} * 0.5),
  md:  {{BORDER_RADIUS}},
  lg:  Math.round({{BORDER_RADIUS}} * 1.5),
  xl:  Math.round({{BORDER_RADIUS}} * 2),
  full: 999,
};

export const SPACING = {
  xs:  4,
  sm:  8,
  md:  16,
  lg:  24,
  xl:  32,
  xxl: 48,
};
