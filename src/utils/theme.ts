export type ThemeId = 'indigo' | 'emerald' | 'ocean' | 'crimson';

export interface ThemeOption {
  id: ThemeId;
  label: string;
  swatchPrimary: string;
  swatchSecondary: string;
  accentHex: string;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'indigo',
    label: 'Indigo & Sky',
    swatchPrimary: '#3730a3',
    swatchSecondary: '#0284c7',
    accentHex: '#3730a3',
  },
  {
    id: 'emerald',
    label: 'Emerald Chalkboard',
    swatchPrimary: '#047857',
    swatchSecondary: '#0d9488',
    accentHex: '#047857',
  },
  {
    id: 'ocean',
    label: 'Ocean Sapphire',
    swatchPrimary: '#1d4ed8',
    swatchSecondary: '#0369a1',
    accentHex: '#1d4ed8',
  },
  {
    id: 'crimson',
    label: 'Crimson & Amber',
    swatchPrimary: '#be123c',
    swatchSecondary: '#d97706',
    accentHex: '#be123c',
  },
];

export interface UserDisplayPrefs {
  theme: ThemeId;
  darkMode: boolean;
}

export const DEFAULT_DISPLAY_PREFS: UserDisplayPrefs = {
  theme: 'indigo',
  darkMode: false,
};

export const DISPLAY_PREFS_STORAGE_KEY = 'csec_coord_geom_display_prefs_v1';

export function isValidThemeId(val: unknown): val is ThemeId {
  return val === 'indigo' || val === 'emerald' || val === 'ocean' || val === 'crimson';
}

export function parseDisplayPrefs(raw: string | null): UserDisplayPrefs {
  if (!raw) return { ...DEFAULT_DISPLAY_PREFS };
  try {
    const parsed = JSON.parse(raw) as Partial<UserDisplayPrefs>;
    return {
      theme: isValidThemeId(parsed.theme) ? parsed.theme : DEFAULT_DISPLAY_PREFS.theme,
      darkMode: typeof parsed.darkMode === 'boolean' ? parsed.darkMode : DEFAULT_DISPLAY_PREFS.darkMode,
    };
  } catch {
    return { ...DEFAULT_DISPLAY_PREFS };
  }
}

export function applyDisplayPrefs(prefs: UserDisplayPrefs): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', prefs.theme);
  if (prefs.darkMode) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}
