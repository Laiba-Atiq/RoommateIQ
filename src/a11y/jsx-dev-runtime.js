// Development build of jsx-runtime.js (same job, React's dev runtime).
import * as React from 'react/jsx-dev-runtime';
import { adapt, swap } from './adapt';

export const Fragment = React.Fragment;
export function jsxDEV(type, props, key, isStatic, source, self) {
  return React.jsxDEV(swap(type), adapt(type, props), key, isStatic, source, self);
}
