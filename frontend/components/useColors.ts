import { colorPalette, ColorPalette } from '@/lib/colors';

export const useColors = () => {
  return { colors: colorPalette as ColorPalette, loading: false };
};
