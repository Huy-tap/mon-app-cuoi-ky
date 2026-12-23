// Design System Tokens — "Dấu Việt" (Bảo tàng Lịch sử Quốc gia Việt Nam)
// Extracted faithfully from ux-ui/01..57 screens

export const COLORS = {
  // Core dark luxury surfaces
  bgPrimary: '#0B0F10',
  bgSurface: '#13191B',
  bgElevated: '#1A2225',
  bgInput: '#161D1F',

  // Heritage Gold & Teal brand accents
  goldPrimary: '#DDA853',
  goldPressed: '#C7923E',
  goldSoft: '#E2B76A',
  goldMuted: 'rgba(221, 168, 83, 0.16)',

  tealSurface: '#1D4B4B',
  tealHighlight: '#245B5B',
  tealSoft: 'rgba(29, 75, 75, 0.38)',

  // Typography
  textPrimary: '#F5F0E6',
  textSecondary: '#B3BCBE',
  textMuted: '#8B9598',
  textOnGold: '#111415',

  // Semantic states
  success: '#2E8B63',
  warning: '#E09F3E',
  danger: '#D64545',

  // Borders & overlays
  borderSubtle: 'rgba(255, 255, 255, 0.09)',
  borderGold: 'rgba(221, 168, 83, 0.35)',
  badgeGlass: 'rgba(12, 18, 20, 0.52)',
} as const;

export const FONTS = {
  serifBold: 'NotoSerif_700Bold',
  serifSemiBold: 'NotoSerif_600SemiBold',
  serifRegular: 'NotoSerif_400Regular',
  sansBold: 'BeVietnamPro_700Bold',
  sansSemiBold: 'BeVietnamPro_600SemiBold',
  sansMedium: 'BeVietnamPro_500Medium',
  sansRegular: 'BeVietnamPro_400Regular',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const RADII = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;
