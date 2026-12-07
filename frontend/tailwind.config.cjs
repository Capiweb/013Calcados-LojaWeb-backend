// ============================================================
// Tailwind theme — lê as cores de lib/brand-colors.json
// NÃO edite cores aqui. Edite apenas lib/brand-colors.json
// ============================================================
const { TinyColor } = require("@ctrl/tinycolor");
const brand = require("./lib/config.json");

const SHADE_STEPS = [
  [50, 95], [100, 90], [150, 85], [200, 80],
  [250, 75], [300, 70], [350, 65], [400, 60],
  [450, 55], [500, 50], [550, 45], [600, 40],
  [650, 35], [700, 30], [750, 25], [800, 20],
  [850, 15], [900, 10], [950,  5],
];

function generateShades(hex) {
  const { h, s, l } = new TinyColor(hex).toHsl();
  // Anchor shade 500 at the base color's actual lightness.
  // Scale shades above/below proportionally so the palette
  // always fits within [0%, 95%] — fixes black turning gray.
  const MID     = 50;        // standardL of shade 500
  const UP_SPAN = 95 - MID;  // 45 steps above
  const DN_SPAN = MID - 5;   // 45 steps below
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

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary:   generateShades(brand.corPrimaria),
        secondary: generateShades(brand.corSecundaria),
      },
    },
  },
};
