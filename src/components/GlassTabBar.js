import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import COLORS from '../constants/colors';
import useReduceMotion from '../hooks/useReduceMotion';

// Floating "glass" bottom tab bar. Each tab has its own burgundy circle behind the
// icon. When you pick another tab the old circle drains away into droplets, the
// droplets travel slowly across to the new tab, and they pour in to fill a new
// circle there. The circles themselves never slide.
//
// HCI notes
//  - Feedback: you watch the "colour" move from the old tab to the new one, so the
//    change of place is seen, not just a swap (Norman: feedback, visibility).
//  - Never colour alone: the active tab also has a white icon, a bold burgundy
//    label and a "selected" state for screen readers.
//  - 5 items, icon + label, each at least 56 pt wide and 64 pt tall (Fitts' law).
//  - Reduce motion: the circle simply switches, with no droplets.
//  - The bar floats over the content (glass blur), so screens leave bottom padding.

const ICONS = { Home: 'home', Search: 'search', Household: 'people-circle', Messages: 'chatbubble', Account: 'person' };
const BLOB = 46;
const CENTER_Y = 7 + BLOB / 2;
const DROP_COUNT = 7;
const KEYS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const rand = (lo, hi) => lo + Math.random() * (hi - lo);
// A fresh, random route for every droplet each time you change tab: its own size,
// start delay, speed, a wandering zig-zag path, and its own landing spot in the circle.
const makePaths = () =>
  Array.from({ length: DROP_COUNT }, () => ({
    size: rand(5, 12),
    delay: rand(0, 500),
    duration: rand(800, 1300),
    x: [rand(-8, 8), rand(-16, 16), rand(-16, 16), rand(-16, 16), rand(-12, 12), rand(-8, 8)],
    y: [rand(-6, 6), rand(-20, 12), rand(-20, 12), rand(-20, 12), rand(-14, 10), rand(-6, 6)],
    endScale: rand(0.4, 0.8),
  }));

// `icons` lets the homeowner side reuse the bar with its own tabs.
export default function GlassTabBar({ state, descriptors, navigation, icons = ICONS }) {
  const insets = useSafeAreaInsets();
  const reduce = useReduceMotion();
  const [barW, setBarW] = useState(0);
  const count = state.routes.length;
  const itemW = (barW - 12) / count; // 12 = the row's side padding
  // When zoomed in the bar has less room: shrink the labels so the longest one
  // still fits its slot (web ignores adjustsFontSizeToFit).
  const longest = Math.max(...state.routes.map((r) => r.name.length));
  const fitSize = barW > 0 ? Math.min(12, (itemW + 10) / (longest * 0.56)) : 12;
  const labelFit = fitSize < 12 ? { fontSize: Math.max(8, fitSize) } : null;

  // fills[i]: how full tab i's circle is (0 empty, 1 full)
  const fills = useRef(state.routes.map((_, i) => new Animated.Value(i === state.index ? 1 : 0))).current;
  const prev = useRef(state.index);
  const drops = useRef(
    Array.from({ length: DROP_COUNT }, () => ({ t: new Animated.Value(1), from: new Animated.Value(0), delta: new Animated.Value(0) }))
  ).current;
  const [paths, setPaths] = useState(makePaths);

  useEffect(() => {
    const from = prev.current;
    const to = state.index;
    prev.current = to;
    if (from === to) return;
    if (reduce || !barW) {
      fills.forEach((f, i) => f.setValue(i === to ? 1 : 0));
      return;
    }
    const p = makePaths();
    setPaths(p);
    fills.forEach((f, i) => {
      if (i === to) {
        // fills up late, as the droplets arrive
        Animated.timing(f, { toValue: 1, duration: 800, delay: 550, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
      } else {
        Animated.timing(f, { toValue: 0, duration: 500, easing: Easing.in(Easing.quad), useNativeDriver: true }).start();
      }
    });
    drops.forEach((d, i) => {
      d.from.setValue((from + 0.5) * itemW);
      d.delta.setValue((to - from) * itemW);
      d.t.setValue(0);
      Animated.timing(d.t, { toValue: 1, duration: p[i].duration, delay: p[i].delay, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start();
    });
  }, [state.index]); // eslint-disable-line react-hooks/exhaustive-deps

  const bottom = Math.max(insets.bottom, 10) + 6;

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom }]}>
      <View style={styles.glass}>
        {/* see-through glass: light blur, almost no tint, a glossy rim */}
        <BlurView intensity={40} tint="light" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: Platform.OS === 'android' ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.07)' }]} />
        <LinearGradient
          pointerEvents="none"
          colors={['rgba(255,255,255,0.55)', 'rgba(255,255,255,0)', 'rgba(255,255,255,0.14)']}
          locations={[0, 0.5, 1]}
          style={StyleSheet.absoluteFill}
        />

        <View style={styles.row} onLayout={(e) => setBarW(e.nativeEvent.layout.width)}>
          {barW > 0 && (
            <>
              {/* one circle per tab, filled or drained */}
              {state.routes.map((r, i) => (
                <Animated.View
                  key={r.key}
                  pointerEvents="none"
                  importantForAccessibility="no-hide-descendants"
                  style={[
                    styles.blob,
                    {
                      left: 6 + i * itemW + (itemW - BLOB) / 2,
                      opacity: fills[i].interpolate({ inputRange: [0, 0.12, 1], outputRange: [0, 1, 1] }),
                      transform: [{ scale: fills[i] }],
                    },
                  ]}
                />
              ))}
              {/* droplets that carry the colour from the old tab to the new one */}
              {drops.map((d, i) => (
                <Animated.View
                  key={i}
                  pointerEvents="none"
                  importantForAccessibility="no-hide-descendants"
                  style={[
                    styles.droplet,
                    {
                      top: CENTER_Y - paths[i].size / 2,
                      width: paths[i].size,
                      height: paths[i].size,
                      borderRadius: paths[i].size,
                      marginLeft: -paths[i].size / 2,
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

          {state.routes.map((route, i) => {
            const focused = state.index === i;
            const opts = descriptors[route.key].options;
            const name = icons[route.name] ?? 'ellipse';
            // white icon fades in as the circle fills; the grey one fades out
            const near = fills[i].interpolate({ inputRange: [0.45, 1], outputRange: [0, 1], extrapolate: 'clamp' });
            const far = fills[i].interpolate({ inputRange: [0, 0.45], outputRange: [1, 0], extrapolate: 'clamp' });
            return (
              <Pressable
                key={route.key}
                onPress={() => {
                  const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                  if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
                }}
                accessibilityRole="tab"
                accessibilityState={{ selected: focused }}
                accessibilityLabel={opts.tabBarAccessibilityLabel ?? route.name}
                style={styles.item}
              >
                <View style={styles.iconBox}>
                  <Animated.View style={[styles.iconLayer, { opacity: far }]}>
                    <Ionicons name={`${name}-outline`} size={24} color={COLORS.muted} />
                  </Animated.View>
                  <Animated.View style={[styles.iconLayer, { opacity: near }]}>
                    <Ionicons name={name} size={24} color={COLORS.white} />
                  </Animated.View>
                  {opts.tabBarBadge != null && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{opts.tabBarBadge}</Text>
                    </View>
                  )}
                </View>
                {/* one line always: long names ("Maintenance") may use a few px of the
                    neighbours' space and shrink a little rather than wrap */}
                <View style={[styles.labelBox, barW > 0 && { width: itemW + 12 }]}>
                  <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[styles.label, focused && styles.labelOn, labelFit]}>
                    {route.name}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16 },
  glass: {
    borderRadius: 30,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.9)',
    shadowColor: COLORS.deepBurgundy,
    shadowOpacity: 0.22,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  row: { flexDirection: 'row', paddingHorizontal: 6, paddingTop: 8, paddingBottom: 8 },
  item: { flex: 1, minHeight: 64, alignItems: 'center' },
  iconBox: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  iconLayer: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  label: { marginTop: 2, fontSize: 12, fontWeight: '400', color: COLORS.muted, textAlign: 'center', letterSpacing: -0.1 },
  labelBox: { alignItems: 'center' },
  labelOn: { fontWeight: '700', color: COLORS.deepBurgundy },
  blob: { position: 'absolute', top: 7, width: BLOB, height: BLOB, borderRadius: BLOB / 2, backgroundColor: COLORS.deepBurgundy },
  droplet: { position: 'absolute', left: 6, backgroundColor: COLORS.deepBurgundy },
  badge: { position: 'absolute', top: -2, right: -2, minWidth: 18, height: 18, paddingHorizontal: 4, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.charcoal, borderWidth: 2, borderColor: COLORS.white },
  badgeText: { fontSize: 10, fontWeight: '700', color: COLORS.white },
});
