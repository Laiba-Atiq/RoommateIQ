import { useSyncExternalStore } from 'react';

// Accessibility settings, shared by both sides of the app (homeowner and room
// seeker). Changed on the Accessibility page (Account > Accessibility), from
// the floating accessibility button, or by voice ("zoom in").
// Kept for the session (no storage on the device yet).
//
//  zoom       how big everything is drawn (1 = normal)
//  colorMode  'none' | 'protanopia' | 'deuteranopia' | 'tritanopia'
//  haptics    vibrate on taps and results
//  spoken     read voice-command replies out loud
//  dock       show the floating accessibility button

export const ZOOM_STEPS = [1, 1.15, 1.3, 1.5, 1.75];

let state = { zoom: 1, colorMode: 'none', haptics: true, spoken: true, dock: true };
const listeners = new Set();

export const getA11y = () => state;

export function setA11y(patch) {
  state = { ...state, ...patch };
  listeners.forEach((fn) => fn());
}

function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useA11y() {
  return useSyncExternalStore(subscribe, getA11y, getA11y);
}

// One step bigger / smaller; returns the new zoom (or null at the end).
export function stepZoom(dir) {
  const i = ZOOM_STEPS.indexOf(state.zoom);
  const next = ZOOM_STEPS[Math.max(0, Math.min(ZOOM_STEPS.length - 1, (i < 0 ? 0 : i) + dir))];
  if (next === state.zoom) return null;
  setA11y({ zoom: next });
  return next;
}

export const zoomLabel = (z) => `${Math.round(z * 100)}%`;
