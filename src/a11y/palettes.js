// Colour-vision modes. Every colour drawn on screen (backgrounds, text, icons,
// borders, gradients) is recoloured for the chosen kind of colour blindness,
// not just the brand palette. Photos are never changed; greys, white and black
// stay the same.
//
// How: each colour is put through a standard colour-blind correction
// ("daltonize"): we simulate how it looks with that colour blindness (Machado
// 2009), take the difference that is lost, and move it into colours that
// person can still see. The main palette colours also get hand-picked
// replacements (colour-blind-safe Okabe-Ito tones, 4.5:1 text contrast) so the
// brand, error and success colours stay clearly apart:
//
//  Protanopia   (red-weak):    burgundy -> deep blue, errors -> amber, success -> teal.
//  Deuteranopia (green-weak):  burgundy -> indigo, errors -> orange, success -> blue.
//  Tritanopia   (blue-yellow): burgundy -> deep teal, errors -> red, cyan -> pink, yellow -> coral.
//
// Colour is still never the only signal (words + icons everywhere).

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
    '#591C30': '#0E5E5E', // brand
    '#43142A': '#094545',
    '#F4E9ED': '#E3F1F1',
    '#C8381C': '#D0021B', // errors
    '#E44728': '#F0444F',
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

// Machado et al. 2009 simulation matrices (full severity), linear RGB
const SIM = {
  protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritanopia: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
// where the lost difference goes: red-green loss -> green/blue, blue-yellow loss -> red/green
const SHIFT = {
  protanopia: [[0, 0, 0], [0.7, 1, 0], [0.7, 0, 1]],
  deuteranopia: [[0, 0, 0], [0.7, 1, 0], [0.7, 0, 1]],
  tritanopia: [[1, 0, 0.7], [0, 1, 0.7], [0, 0, 0]],
};
const toLin = (v) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const toSrgb = (l) => {
  const c = l <= 0.0031308 ? l * 12.92 : 1.055 * l ** (1 / 2.4) - 0.055;
  return Math.round(Math.max(0, Math.min(1, c)) * 255);
};
const mul = (m, v) => m.map((row) => row[0] * v[0] + row[1] * v[1] + row[2] * v[2]);

function daltonize(mode, [r, g, b]) {
  const lin = [toLin(r), toLin(g), toLin(b)];
  const sim = mul(SIM[mode], lin);
  const err = lin.map((c, i) => c - sim[i]);
  const fix = mul(SHIFT[mode], err);
  return lin.map((c, i) => toSrgb(c + fix[i]));
}
const hex2 = (n) => n.toString(16).padStart(2, '0').toUpperCase();

const cache = {};

// The colour to draw in `mode` instead of `color` (same colour if unchanged).
export function mapColor(mode, color) {
  if (mode === 'none' || typeof color !== 'string') return color;
  const c = (cache[mode] ??= new Map());
  if (c.has(color)) return c.get(color);
  const p = parse(color);
  let out = color;
  if (p) {
    const to = TABLE[mode][p.key];
    const [r, g, b] = to ? rgb(to).split(',').map(Number) : daltonize(mode, p.key.split(',').map(Number));
    out = p.alpha ? `rgba(${r},${g},${b},${p.a})` : `#${hex2(r)}${hex2(g)}${hex2(b)}`;
    if (!to && !p.alpha && out.toLowerCase() === `#${p.key.split(',').map((n) => hex2(+n)).join('')}`.toLowerCase()) out = color;
  }
  c.set(color, out);
  return out;
}
