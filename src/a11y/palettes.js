// Colour-vision modes. Each mode swaps the app's palette colours for ones that
// stay easy to tell apart with that kind of colour blindness. Photos are never
// changed, and greys / white / charcoal stay the same.
//
//  Protanopia   (red-weak):    reds look dark and brownish, red vs green is hard.
//               Brand burgundy -> deep blue, errors -> amber, success -> teal.
//  Deuteranopia (green-weak):  red vs green is hard.
//               Brand -> indigo, errors -> orange, success -> blue.
//  Tritanopia   (blue-yellow): blue vs green and yellow vs pink are hard; reds are fine.
//               Brand stays burgundy, Soft Cyan accents -> soft pink, warm yellow -> coral.
//
// Colours were picked from colour-blind-safe sets (Okabe-Ito / Wong) and keep
// text at 4.5:1 or better on white. Colour is still never the only signal.

const rgb = (hex) => {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',');
};

// original palette colour -> replacement, per mode
const MAP = {
  protanopia: {
    '#591C30': '#0B4F8C', // brand
    '#43142A': '#083A68', // brand pressed
    '#F4E9ED': '#E5EEF7', // brand tint
    '#C8381C': '#A85A00', // errors
    '#E44728': '#E69F00', // error fills / tints
    '#2E7D4F': '#00796B', // success
  },
  deuteranopia: {
    '#591C30': '#3B2A8C',
    '#43142A': '#2B1F68',
    '#F4E9ED': '#EDEAF7',
    '#C8381C': '#C25A00',
    '#E44728': '#F08A24',
    '#2E7D4F': '#0072B2',
  },
  tritanopia: {
    '#A9DCE0': '#F4BFCF', // Soft Cyan accents
    '#EAF6F7': '#FCEBF1',
    '#E6F4F5': '#FAE3EB',
    '#FFD27A': '#FF9E8A', // warm yellow
    '#FFF3C4': '#FFE1DA',
    '#2E7D4F': '#1B5E20',
  },
};

const TABLE = Object.fromEntries(
  Object.entries(MAP).map(([mode, pairs]) => [mode, Object.fromEntries(Object.entries(pairs).map(([a, b]) => [rgb(a), b]))])
);

export const COLOR_MODES = [
  { id: 'none', title: 'Standard colours', text: 'The usual RoommateIQ colours.' },
  { id: 'protanopia', title: 'Protanopia', text: 'Red-weak. Reds look dark, red and green look alike.' },
  { id: 'deuteranopia', title: 'Deuteranopia', text: 'Green-weak. Red and green look alike.' },
  { id: 'tritanopia', title: 'Tritanopia', text: 'Blue-yellow. Blue and green, yellow and pink look alike.' },
];

// The key palette colours, for the swatches on the settings page
export const SWATCHES = ['#591C30', '#C8381C', '#2E7D4F', '#A9DCE0', '#FFD27A'];

function parse(str) {
  const s = str.trim();
  let m = /^#([0-9a-f]{3,8})$/i.exec(s);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('');
    const n = (i) => parseInt(h.slice(i, i + 2), 16);
    return { key: `${n(0)},${n(2)},${n(4)}`, a: h.length === 8 ? n(6) / 255 : 1, alpha: h.length === 8 };
  }
  m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/i.exec(s);
  if (m) return { key: `${+m[1]},${+m[2]},${+m[3]}`, a: m[4] != null ? +m[4] : 1, alpha: m[4] != null };
  return null;
}

const cache = {};

// The colour to draw in `mode` instead of `color` (same colour if unchanged).
export function mapColor(mode, color) {
  if (mode === 'none' || typeof color !== 'string') return color;
  const c = (cache[mode] ??= new Map());
  if (c.has(color)) return c.get(color);
  const p = parse(color);
  let out = color;
  const to = p && TABLE[mode][p.key];
  if (to) {
    if (p.alpha) {
      const [r, g, b] = rgb(to).split(',');
      out = `rgba(${r},${g},${b},${p.a})`;
    } else out = to;
  }
  c.set(color, out);
  return out;
}
