import type { HardwareThemeId, ThemeMeta } from '../types/printer';

export const DEFAULT_THEME_ID: HardwareThemeId = 'vintage-red';

export const VINTAGE_RED_THEME: ThemeMeta = {
  id: 'vintage-red',
  name: '复古圣诞红',
  enName: 'NOEL',
  posterBgTop: '#241414',
  posterBgBottom: '#130D0E',
  posterAccent: '#D94336',
};

export function getThemeMeta(): ThemeMeta {
  return VINTAGE_RED_THEME;
}
