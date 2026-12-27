export interface AppTheme {
  isDark: boolean;
  colors: {
    background: string;
    surface: string;
    surfaceAlt: string;
    card: string;
    cardPressed: string;
    border: string;
    borderStrong: string;
    text: string;
    textSecondary: string;
    textMuted: string;
    primary: string;
    primaryDark: string;
    primarySoft: string;
    primaryText: string;
    accent: string;
    accentSoft: string;
    danger: string;
    dangerSoft: string;
    success: string;
    successSoft: string;
    headerBg: string;
    tabBarBg: string;
    tabBarInactive: string;
    chipBg: string;
    chipBorder: string;
    shadow: string;
    heroOverlay: string;
  };
}

export const LIGHT_THEME: AppTheme = {
  isDark: false,
  colors: {
    background: '#F4F6F8',
    surface: '#FFFFFF',
    surfaceAlt: '#EEF2F5',
    card: '#FFFFFF',
    cardPressed: '#F1F5F9',
    border: '#E2E8F0',
    borderStrong: '#CBD5E1',
    text: '#0F172A',
    textSecondary: '#334155',
    textMuted: '#64748B',
    primary: '#0F766E',
    primaryDark: '#115E59',
    primarySoft: '#CCFBF1',
    primaryText: '#FFFFFF',
    accent: '#C2410C',
    accentSoft: '#FFEDD5',
    danger: '#DC2626',
    dangerSoft: '#FEE2E2',
    success: '#15803D',
    successSoft: '#DCFCE7',
    headerBg: '#FFFFFF',
    tabBarBg: '#FFFFFF',
    tabBarInactive: '#64748B',
    chipBg: '#FFFFFF',
    chipBorder: '#E2E8F0',
    shadow: '#0F172A',
    heroOverlay: '#0B3B38',
  },
};

export const DARK_THEME: AppTheme = {
  isDark: true,
  colors: {
    background: '#0A0F1A',
    surface: '#111827',
    surfaceAlt: '#1A2438',
    card: '#131C2E',
    cardPressed: '#1D2940',
    border: '#1F2C44',
    borderStrong: '#334155',
    text: '#F1F5F9',
    textSecondary: '#CBD5E1',
    textMuted: '#94A3B8',
    primary: '#2DD4BF',
    primaryDark: '#14B8A6',
    primarySoft: '#123133',
    primaryText: '#042F2E',
    accent: '#FB923C',
    accentSoft: '#3B2314',
    danger: '#F87171',
    dangerSoft: '#3B181A',
    success: '#4ADE80',
    successSoft: '#143321',
    headerBg: '#111827',
    tabBarBg: '#0F172A',
    tabBarInactive: '#94A3B8',
    chipBg: '#131C2E',
    chipBorder: '#1F2C44',
    shadow: '#000000',
    heroOverlay: '#0D2A2B',
  },
};

export const SOURCE_COLORS: Record<string, string> = {
  BBC: '#B80000',
  'BBC News': '#B80000',
  العربية: '#5B21B6',
  Kooora: '#047857',
  كووورة: '#047857',
  'المصري اليوم': '#1D4ED8',
  الشرق: '#0E7490',
  Masrawy: '#B45309',
  مصراوي: '#B45309',
  البيان: '#1E40AF',
  'DW.com': '#0369A1',
  DW: '#0369A1',
  'جريدة المال': '#15803D',
  'اليوم السابع': '#DC2626',
  الجزيرة: '#D97706',
  'سكاي نيوز عربية': '#BE123C',
  RT: '#166534',
  سبوتنيك: '#1E3A8A',
};

export function getSourceColor(source?: string, fallback = '#0F766E'): string {
  if (!source) return fallback;
  const trimmed = source.trim();
  if (SOURCE_COLORS[trimmed]) return SOURCE_COLORS[trimmed];
  const lower = trimmed.toLowerCase();
  for (const [key, val] of Object.entries(SOURCE_COLORS)) {
    if (lower.includes(key.toLowerCase()) || key.toLowerCase().includes(lower)) {
      return val;
    }
  }
  return fallback;
}
