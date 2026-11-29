import { createContext, createElement, useContext, useEffect, useRef } from 'react';
import { Text } from 'react-native';
import { navigationRef } from '../navigation/navigationRef';

// "Read this page": every screen of both sides is wrapped in a PageScope (the
// navigators' screenLayout), and every <Text> on it reports its words to that
// scope (adapt.js swaps Text for ReadableText). readPage() then reads the
// screen that is open right now, top to bottom — so new screens work without
// extra code. Text hidden from screen readers is skipped.

const Scope = createContext(null);
const scopes = new Map(); // route key -> Map(order -> text)
let seq = 0;

export function PageScope({ routeKey, children }) {
  return createElement(Scope.Provider, { value: routeKey }, children);
}

export const pageLayout = ({ route, children }) => createElement(PageScope, { routeKey: route.key }, children);

// a Text's own words (nested Text reports its own)
function ownText(children) {
  if (children == null || typeof children === 'boolean') return '';
  if (typeof children === 'string' || typeof children === 'number') return String(children);
  if (Array.isArray(children)) return children.map(ownText).join('');
  return '';
}

export function ReadableText(props) {
  const key = useContext(Scope);
  const order = useRef(0);
  if (!order.current) order.current = ++seq; // render order = top-to-bottom order
  const hidden =
    props.accessibilityElementsHidden || props.importantForAccessibility === 'no-hide-descendants' || props['aria-hidden'] === true;
  const words = (props.accessibilityLabel || ownText(props.children)).replace(/\s+/g, ' ').trim();

  useEffect(() => {
    if (!key || hidden || !words) return undefined;
    const id = order.current;
    if (!scopes.has(key)) scopes.set(key, new Map());
    scopes.get(key).set(id, words);
    return () => {
      const m = scopes.get(key);
      m?.delete(id);
      if (m && !m.size) scopes.delete(key);
    };
  }, [key, hidden, words]);

  return createElement(Text, props);
}

function focusedRoute() {
  if (!navigationRef.isReady()) return null;
  let state = navigationRef.getRootState();
  let route = null;
  while (state?.routes) {
    route = state.routes[state.index ?? 0];
    state = route.state;
  }
  return route;
}

// The open screen's words as one piece of speech, or '' when there is nothing.
export function readPage(max = 3500) {
  const route = focusedRoute();
  const m = route && scopes.get(route.key);
  if (!m) return '';
  const parts = [];
  for (const [, t] of [...m.entries()].sort((a, b) => a[0] - b[0])) {
    if (/^[A-Z]{1,3}$/.test(t)) continue; // avatar initials ("IB") — the name is read next
    if (parts[parts.length - 1] !== t) parts.push(t);
  }
  let out = '';
  for (const p of parts) {
    const piece = /[.!?:…]$/.test(p) ? p : `${p}.`;
    if (out.length + piece.length > max) {
      out += ' And more below.';
      break;
    }
    out += (out ? ' ' : '') + piece;
  }
  return out;
}
