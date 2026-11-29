import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import COLORS from '../constants/colors';
import useReduceMotion from '../hooks/useReduceMotion';

// Two-or-more option switch (e.g. Rooms | Roommates) that uses the same "water drop"
// transition as the bottom tab bar: the old option's burgundy pill drains into
// droplets, they wander slowly across to the new option and pour in to fill its pill.
//
// HCI notes
//  - Consistency: same motion language as the tab bar (Nielsen: consistency & standards).
//  - Feedback: you see the selection travel, not just swap.
//  - Never colour alone: the chosen option has white text on burgundy and a "selected"
//    state for screen readers; each option is at least 44 pt tall and half the width.
//  - Reduce motion: the pill switches instantly, no droplets.
const H = 44;
const PAD = 4;
const DROP_COUNT = 7;
const KEYS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const rand = (lo, hi) => lo + Math.random() * (hi - lo);
const makePaths = () =>
  Array.from({ length: DROP_COUNT }, () => ({
    size: rand(5, 11),
    delay: rand(0, 350),
    duration: rand(650, 1000),
    x: [rand(-8, 8), rand(-14, 14), rand(-14, 14), rand(-14, 14), rand(-10, 10), rand(-8, 8)],
    y: [rand(-4, 4), rand(-12, 10), rand(-12, 10), rand(-12, 10), rand(-10, 8), rand(-4, 4)],
    endScale: rand(0.4, 0.8),
  }));

// role: 'tab' for switching views (default), 'radio' when it's a choice (e.g. a filter)
export default function DropSegment({ options, value, onChange, role = 'tab', label }) {
  const reduce = useReduceMotion();
  const [w, setW] = useState(0);
  const count = options.length;
  const itemW = (w - PAD * 2) / count;
  const index = Math.max(0, options.findIndex(([k]) => k === value));

  const fills = useRef(options.map((_, i) => new Animated.Value(i === index ? 1 : 0))).current;
  const prev = useRef(index);
  const drops = useRef(
    Array.from({ length: DROP_COUNT }, () => ({ t: new Animated.Value(1), from: new Animated.Value(0), delta: new Animated.Value(0) }))
  ).current;
  const [paths, setPaths] = useState(makePaths);

  useEffect(() => {
    const from = prev.current;
    const to = index;
    prev.current = to;
    if (from === to) return;
    if (reduce || !w) {
      fills.forEach((f, i) => f.setValue(i === to ? 1 : 0));
      return;
    }
    const p = makePaths();
    setPaths(p);
    fills.forEach((f, i) => {
      if (i === to) Animated.timing(f, { toValue: 1, duration: 650, delay: 450, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
      else Animated.timing(f, { toValue: 0, duration: 420, easing: Easing.in(Easing.quad), useNativeDriver: true }).start();
    });
    drops.forEach((d, i) => {
      d.from.setValue((from + 0.5) * itemW);
      d.delta.setValue((to - from) * itemW);
      d.t.setValue(0);
      Animated.timing(d.t, { toValue: 1, duration: p[i].duration, delay: p[i].delay, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start();
    });
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View style={styles.wrap} accessibilityRole={role === 'radio' ? 'radiogroup' : 'tablist'} accessibilityLabel={label} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      {w > 0 && (
        <>
          {options.map(([k], i) => (
            <Animated.View
              key={k}
              pointerEvents="none"
              style={[
                styles.pill,
                {
                  left: PAD + i * itemW,
                  width: itemW,
                  opacity: fills[i].interpolate({ inputRange: [0, 0.12, 1], outputRange: [0, 1, 1] }),
                  transform: [{ scale: fills[i] }],
                },
              ]}
            />
          ))}
          {drops.map((d, i) => (
            <Animated.View
              key={i}
              pointerEvents="none"
              style={[
                styles.droplet,
                {
                  top: PAD + H / 2 - paths[i].size / 2,
                  width: paths[i].size,
                  height: paths[i].size,
                  borderRadius: paths[i].size,
                  marginLeft: PAD - paths[i].size / 2,
                  opacity: d.t.interpolate({ inputRange: [0, 0.06, 0.88, 1], outputRange: [0, 1, 1, 0] }),
                  transform: [
                    {
                      translateX: Animated.add(
                        Animated.add(d.from, Animated.multiply(d.t, d.delta)),
                        d.t.interpolate({ inputRange: KEYS, outputRange: paths[i].x })
                      ),
                    },
                    { translateY: d.t.interpolate({ inputRange: KEYS, outputRange: paths[i].y }) },
                    { scale: d.t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1, paths[i].endScale] }) },
                  ],
                },
              ]}
            />
          ))}
        </>
      )}
      {options.map(([k, label], i) => {
        const near = fills[i].interpolate({ inputRange: [0.45, 1], outputRange: [0, 1], extrapolate: 'clamp' });
        const far = fills[i].interpolate({ inputRange: [0, 0.45], outputRange: [1, 0], extrapolate: 'clamp' });
        return (
          <Pressable
            key={k}
            onPress={() => onChange(k)}
            accessibilityRole={role}
            accessibilityState={role === 'radio' ? { selected: value === k, checked: value === k } : { selected: value === k }}
            accessibilityLabel={label}
            style={styles.item}
          >
            <Animated.Text style={[styles.text, { color: COLORS.muted, opacity: far }]}>{label}</Animated.Text>
            <Animated.Text style={[styles.text, styles.textOn, { opacity: near }]}>{label}</Animated.Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', padding: PAD, borderRadius: 16, backgroundColor: COLORS.ashGrey },
  item: { flex: 1, height: H, alignItems: 'center', justifyContent: 'center' },
  text: { fontSize: 15, fontWeight: '700' },
  textOn: { position: 'absolute', color: COLORS.white },
  pill: { position: 'absolute', top: PAD, height: H, borderRadius: 12, backgroundColor: COLORS.deepBurgundy },
  droplet: { position: 'absolute', left: 0, backgroundColor: COLORS.deepBurgundy },
});
