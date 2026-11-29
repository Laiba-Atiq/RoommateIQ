// Our screens' JSX goes through here (metro.config.js points `react/jsx-runtime`
// at this file for files in src/), so adapt() can apply the accessibility
// settings to every element. This file itself uses React's own runtime.
import * as React from 'react/jsx-runtime';
import { adapt, swap } from './adapt';

export const Fragment = React.Fragment;
export function jsx(type, props, key) {
  return React.jsx(swap(type), adapt(type, props), key);
}
export function jsxs(type, props, key) {
  return React.jsxs(swap(type), adapt(type, props), key);
}
