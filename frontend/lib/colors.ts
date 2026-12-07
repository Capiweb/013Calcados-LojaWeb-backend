// ============================================================
// 🎨 Configuração de cores da marca
// ➜  Edite APENAS lib/brand-colors.json
//    Os tons (50–950) são gerados automaticamente.
// ============================================================

import { TinyColor } from "@ctrl/tinycolor";
import brandColors from "./config.json";

const PRIMARY   = brandColors.corPrimaria;
const SECONDARY = brandColors.corSecundaria;

// ============================================================

export interface ColorPalette {
  primary: Record<string, string>;
  secondary: Record<string, string>;
  neutral: Record<string, string>;
}

const SHADE_STEPS: Array<[number, number]> = [
  [50,  95], [100, 90], [150, 85], [200, 80],
  [250, 75], [300, 70], [350, 65], [400, 60],
  [450, 55], [500, 50], [550, 45], [600, 40],
  [650, 35], [700, 30], [750, 25], [800, 20],
  [850, 15], [900, 10], [950,  5],
];

function generateShades(baseHex: string): Record<string, string> {
  const { h, s, l } = new TinyColor(baseHex).toHsl();
  // Anchor shade 500 at the base color's actual lightness.
  // Scale shades above/below proportionally so the palette
  // always fits within [0%, 95%] — fixes black turning gray.
  const MID     = 50;
  const UP_SPAN = 95 - MID;
  const DN_SPAN = MID - 5;
  const upRoom  = 95 - l;
  const dnRoom  = l;
  return Object.fromEntries(
    SHADE_STEPS.map(([shade, stdL]) => {
      const finalL = stdL >= MID
        ? l + (stdL - MID) * (upRoom / UP_SPAN)
        : l - (MID - stdL) * (dnRoom / DN_SPAN);
      return [
        String(shade),
        new TinyColor({ h, s: s * 100, l: Math.min(Math.max(finalL, 0), 95) }).toHexString(),
      ];
    })
  );
}

export const primaryColors   = generateShades(PRIMARY);
export const secondaryColors = generateShades(SECONDARY);

export const neutralColors: Record<string, string> = {
  "50":  "#FAFAFA",
  "100": "#F3F4F6",
  "150": "#E5E7EB",
  "200": "#D1D5DB",
  "250": "#C4C7CF",
  "300": "#B4B8C0",
  "350": "#A4A8B0",
  "400": "#9CA3AF",
  "450": "#8B92A0",
  "500": "#6B7280",
  "550": "#5D6470",
  "600": "#4B5563",
  "650": "#3D4455",
  "700": "#2F3748",
  "750": "#252F3F",
  "800": "#1D2635",
  "850": "#151D2D",
  "900": "#0D1625",
  "950": "#05101D",
  black: "#000000",
  white: "#FFFFFF",
};

export const colorPalette: ColorPalette = {
  primary:   primaryColors,
  secondary: secondaryColors,
  neutral:   neutralColors,
};

/** true quando a cor primária-500 é escura (luminância < 0.4) */
export const isPrimaryDark: boolean = new TinyColor(PRIMARY).isDark();
