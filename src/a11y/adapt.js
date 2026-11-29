import { Pressable, Switch, Text, TouchableHighlight, TouchableOpacity, TouchableWithoutFeedback } from 'react-native';
import { getA11y } from './settings';
import { mapColor } from './palettes';
import haptic from './haptics';
import { ReadableText } from './pageText';

// Runs for every element our own screens create (src/a11y/jsx-runtime.js,
// wired up in metro.config.js), so the accessibility settings reach every
// screen on both sides without editing each one:
//  - Colour-vision mode: palette colours in styles and colour props are swapped
//    for the mode's colours (photos untouched).
//  - Haptics: every button press gives a light tap.
//  - Read this page: every Text reports its words to the open screen (pageText.js).

// Text -> ReadableText (same Text, plus it tells "read this page" its words)
export const swap = (type) => (type === Text ? ReadableText : type);

const PRESSABLES = new Set([Pressable, TouchableOpacity, TouchableHighlight, TouchableWithoutFeedback]);
const COLOR_PROPS = ['color', 'placeholderTextColor', 'selectionColor', 'tintColor', 'cursorColor', 'thumbColor'];
const STYLE_PROPS = ['style', 'contentContainerStyle', 'columnWrapperStyle'];

let styleCache = new WeakMap();
let cacheMode = 'none';

function isPlain(o) {
  if (!o || typeof o !== 'object') return false;
  const p = Object.getPrototypeOf(o);
  return p === Object.prototype || p === null;
}

function mapStyle(mode, style) {
  if (!style || typeof style !== 'object') return style;
  if (Array.isArray(style)) {
    let changed = false;
    const out = style.map((s) => {
      const m = mapStyle(mode, s);
      if (m !== s) changed = true;
      return m;
    });
    return changed ? out : style;
  }
  if (!isPlain(style)) return style;
  const hit = styleCache.get(style);
  if (hit) return hit;
  let out = style;
  for (const k in style) {
    const v = style[k];
    if (typeof v === 'string' && /color$/i.test(k)) {
      const m = mapColor(mode, v);
      if (m !== v) {
        if (out === style) out = { ...style };
        out[k] = m;
      }
    }
  }
  styleCache.set(style, out);
  return out;
}

export function adapt(type, props) {
  if (!props) return props;
  // a11yRawColors: draw these colours exactly as given (the colour-mode previews)
  if (props.a11yRawColors) {
    const { a11yRawColors, ...rest } = props; // eslint-disable-line no-unused-vars
    return rest;
  }
  const { colorMode: mode, haptics } = getA11y();
  const tap = haptics && (PRESSABLES.has(type) || type === Switch);
  if (mode === 'none' && !tap) return props;

  let out = props;
  const set = (k, v) => {
    if (out === props) out = { ...props };
    out[k] = v;
  };

  if (mode !== 'none') {
    if (cacheMode !== mode) {
      styleCache = new WeakMap();
      cacheMode = mode;
    }
    for (const k of STYLE_PROPS) {
      const v = props[k];
      if (typeof v === 'function') set(k, (...a) => mapStyle(mode, v(...a)));
      else if (v) {
        const m = mapStyle(mode, v);
        if (m !== v) set(k, m);
      }
    }
    for (const k of COLOR_PROPS) {
      const v = props[k];
      if (typeof v === 'string') {
        const m = mapColor(mode, v);
        if (m !== v) set(k, m);
      }
    }
    if (Array.isArray(props.colors) && props.colors.every((c) => typeof c === 'string')) {
      const m = props.colors.map((c) => mapColor(mode, c));
      if (m.some((c, i) => c !== props.colors[i])) set('colors', m);
    }
    if (isPlain(props.trackColor)) {
      const t = props.trackColor;
      set('trackColor', { false: mapColor(mode, t.false), true: mapColor(mode, t.true) });
    }
  }

  if (tap) {
    if (typeof props.onPress === 'function') {
      const fn = props.onPress;
      set('onPress', (...a) => {
        haptic.tap();
        return fn(...a);
      });
    }
    if (type === Switch && typeof props.onValueChange === 'function') {
      const fn = props.onValueChange;
      set('onValueChange', (...a) => {
        haptic.tap();
        return fn(...a);
      });
    }
  }
  return out;
}
