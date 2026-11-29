import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useNavigation } from '@react-navigation/native';
import useReduceMotion from '../hooks/useReduceMotion';

// "Expand" transition between a card and its detail page (shared element).
// Tapping a room or person card lifts a copy of the card's photo and grows it
// into the photo spot on the detail page, which fades in underneath; going back
// shrinks it into the card again. Plain React Native Animated, so it runs the
// same on phones and on web.
//
// Smooth on phones: the copy is laid out at its end spot and only moved and
// scaled (translate/scale + opacity), which run on the native driver, off the
// JavaScript thread that is busy building the new page. Only the corner
// rounding is animated from JavaScript (it can't run natively).
//
//   card:   const expand = useExpand();
//           expand.open(photoRef.current, { key: 'room:r1', source, radius: 22 }, () => navigation.navigate(...));
//   detail: const target = useExpandTarget('room:r1', 20);
//           <View ref={target.ref} onLayout={target.onLayout} style={[..., target.style]}>photo</View>
//
// HCI notes
//  - Continuity: the photo you tapped visibly becomes the page you open, so you
//    always know where you are and where "back" will take you.
//  - Short (320 ms) and eased; nothing loops.
//  - Reduce motion: no flying photo, the page just fades in.

const ExpandContext = createContext(null);
const DURATION = 320;

export function ExpandProvider({ children }) {
  const reduce = useReduceMotion();
  const rootRef = useRef(null);
  const layoutW = useRef(1);
  const origins = useRef(new Map()); // key -> { source, rect, radius } of the card that opened it
  const landed = useRef(new Map()); // key -> { rect, radius } of the detail photo it grew into
  const waiting = useRef(null); // { key, source, from, radius } until the detail photo reports in
  const [shot, setShot] = useState(null); // what the overlay draws: { source, from, to, fromR, toR }
  const [hiddenKey, setHiddenKey] = useState(null);
  const progress = useRef(new Animated.Value(0)).current; // native: move + scale
  const fade = useRef(new Animated.Value(1)).current; // native: opacity
  const round = useRef(new Animated.Value(0)).current; // JS: corner radius
  const fallback = useRef(null);

  // Rect of a view relative to the overlay root (corrects for any zoom scaling).
  const measure = useCallback((node) => new Promise((resolve) => {
    if (!node?.measureInWindow || !rootRef.current) return resolve(null);
    rootRef.current.measureInWindow((rx, ry, rw) => {
      const s = rw && layoutW.current ? rw / layoutW.current : 1;
      node.measureInWindow((x, y, w, h) => {
        if (!w || !h) return resolve(null);
        resolve({ x: (x - rx) / s, y: (y - ry) / s, w: w / s, h: h / s });
      });
    });
  }), []);

  const finish = useCallback(() => {
    clearTimeout(fallback.current);
    waiting.current = null;
    setHiddenKey(null);
    Animated.timing(fade, { toValue: 0, duration: 120, useNativeDriver: true }).start(() => setShot(null));
  }, [fade]);

  const fly = useCallback((next) => {
    clearTimeout(fallback.current);
    progress.setValue(0);
    round.setValue(0);
    fade.setValue(1);
    setShot(next);
    const timing = { toValue: 1, duration: DURATION, easing: Easing.out(Easing.cubic) };
    Animated.parallel([
      Animated.timing(progress, { ...timing, useNativeDriver: true }),
      Animated.timing(round, { ...timing, useNativeDriver: false }),
    ]).start(finish);
  }, [progress, round, fade, finish]);

  // Card pressed: remember where the photo is, cover it with the copy, open the page.
  const open = useCallback(async (node, { key, source, radius = 0 }, navigate) => {
    if (reduce || !source || !node) return navigate();
    const rect = await measure(node);
    if (!rect) return navigate();
    origins.current.set(key, { source, rect, radius });
    waiting.current = { key, source, from: rect, radius };
    progress.setValue(0);
    round.setValue(0);
    fade.setValue(1);
    setShot({ source, from: rect, to: rect, fromR: radius, toR: radius });
    setHiddenKey(key);
    navigate();
    // if the page never reports its photo spot, don't leave the copy hanging
    fallback.current = setTimeout(finish, 900);
  }, [reduce, measure, progress, round, fade, finish]);

  // Detail page photo is laid out: grow the copy into it.
  const land = useCallback(async (key, node, radius) => {
    const w = waiting.current;
    if (!w || w.key !== key) return;
    const to = await measure(node);
    if (!to) return finish();
    landed.current.set(key, { rect: to, radius });
    waiting.current = null;
    fly({ source: w.source, from: w.from, to, fromR: w.radius, toR: radius });
  }, [measure, fly, finish]);

  // Leaving the detail page: shrink its photo back into the card it came from.
  // Starts at once from where the photo landed (the page may already be gone,
  // so it can't be measured any more).
  const close = useCallback((key) => {
    const o = origins.current.get(key);
    const l = landed.current.get(key);
    origins.current.delete(key);
    landed.current.delete(key);
    if (reduce || !o || !l) return;
    setHiddenKey(key);
    fly({ source: o.source, from: l.rect, to: o.rect, fromR: l.radius, toR: o.radius });
  }, [reduce, fly]);

  useEffect(() => () => clearTimeout(fallback.current), []);

  // The copy sits at `to` and starts transformed to look like `from`.
  let move = null;
  if (shot) {
    const { from, to } = shot;
    const sx = from.w / to.w;
    const sy = from.h / to.h;
    const lerp = (a, b) => progress.interpolate({ inputRange: [0, 1], outputRange: [a, b] });
    move = {
      frame: { left: to.x, top: to.y, width: to.w, height: to.h, opacity: fade },
      transform: [
        { translateX: lerp(from.x + from.w / 2 - (to.x + to.w / 2), 0) },
        { translateY: lerp(from.y + from.h / 2 - (to.y + to.h / 2), 0) },
        { scaleX: lerp(sx, 1) },
        { scaleY: lerp(sy, 1) },
      ],
      // radius is drawn before scaling, so divide by the starting scale to look right
      radius: round.interpolate({ inputRange: [0, 1], outputRange: [shot.fromR / Math.sqrt(sx * sy), shot.toR] }),
    };
  }
  return (
    <ExpandContext.Provider value={{ open, land, close, hiddenKey }}>
      <View ref={rootRef} style={styles.root} onLayout={(e) => { layoutW.current = e.nativeEvent.layout.width; }} collapsable={false}>
        {children}
        {shot && (
          <Animated.View
            testID="expand-shot"
            pointerEvents="none"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={[styles.shot, move.frame, { transform: move.transform }]}
          >
            <Animated.View style={[styles.clip, { borderRadius: move.radius }]}>
              <Image source={shot.source} style={StyleSheet.absoluteFill} contentFit="cover" />
            </Animated.View>
          </Animated.View>
        )}
      </View>
    </ExpandContext.Provider>
  );
}

const noop = { open: (_n, _o, navigate) => navigate(), land: () => {}, close: () => {}, hiddenKey: null };
export const useExpand = () => useContext(ExpandContext) ?? noop;

// For the detail page's photo spot: hides the real photo while the copy is in
// flight, tells the provider where to land, and shrinks back on leave.
export function useExpandTarget(key, radius = 0) {
  const { land, close, hiddenKey } = useExpand();
  const navigation = useNavigation();
  const ref = useRef(null);
  useEffect(() => {
    if (!key) return undefined;
    return navigation.addListener('beforeRemove', () => close(key));
  }, [navigation, key, close]);
  return {
    ref,
    onLayout: () => key && land(key, ref.current, radius),
    style: hiddenKey && hiddenKey === key ? styles.hidden : null,
  };
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  shot: { position: 'absolute' },
  clip: { ...StyleSheet.absoluteFillObject, overflow: 'hidden' },
  hidden: { opacity: 0 },
});
