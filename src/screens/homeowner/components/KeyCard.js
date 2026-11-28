import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, PanResponder, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Accelerometer } from 'expo-sensors';
import { useIsFocused } from '@react-navigation/native';

import COLORS from '../../../constants/colors';

// A metal "key" card (React Native take on the React Bits ReflectiveCard).
//   - Tilts and the light moves across it as you tilt the phone (accelerometer)
//   - Drag sideways to spin it; let go and it settles on the front or back
//   - Tap to flip it over
// Reduced motion (phone setting) turns the tilt and intro off.

const METALS = {
  // Master key: burgundy metal with light text
  burgundy: {
    colors: ['#7d2b45', '#591C30', '#3e1322', '#6a2339', '#45162a'],
    ink: COLORS.offWhite,
    muted: 'rgba(250, 250, 250, 0.72)',
    tile: 'rgba(250, 250, 250, 0.14)',
    stripe: 'rgba(0, 0, 0, 0.45)',
  },
  // Room-seeker ID: Soft Cyan metal with dark text
  cyan: {
    colors: ['#d6eff1', '#A9DCE0', '#c8e9ec', '#8fcdd2', '#bfe4e7'],
    ink: COLORS.charcoal,
    muted: 'rgba(41, 41, 41, 0.7)',
    tile: 'rgba(255, 255, 255, 0.55)',
    stripe: 'rgba(41, 41, 41, 0.75)',
  },
  // Room keys: brushed silver with dark text
  silver: {
    colors: ['#f7f7f8', '#d6d6db', '#eeeef1', '#c4c4ca', '#e8e8eb'],
    ink: COLORS.charcoal,
    muted: 'rgba(41, 41, 41, 0.68)',
    tile: 'rgba(255, 255, 255, 0.7)',
    stripe: 'rgba(41, 41, 41, 0.75)',
  },
};

const MONO = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' });
const TILT_DEG = 14;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const deg = (value) => value.interpolate({ inputRange: [-360, 360], outputRange: ['-360deg', '360deg'] });

export default function KeyCard({
  width,
  metal = 'burgundy',
  badge,
  badgeIcon = 'key-outline',
  status,
  statusDot = COLORS.softCyan,
  title,
  subtitle,
  idLabel,
  idValue,
  tile, // { icon, label, onPress } — the small square in the bottom corner
  back = [], // [{ label, value }] shown on the back
  flipRef, // lets a button outside the card flip it
}) {
  const m = METALS[metal];
  const height = Math.round(width * 0.63);
  const focused = useIsFocused();

  const tiltX = useRef(new Animated.Value(0)).current;
  const tiltY = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;
  const presence = useRef(new Animated.Value(1)).current;
  const spinNow = useRef(0);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const id = spin.addListener(({ value }) => (spinNow.current = value));
    AccessibilityInfo.isReduceMotionEnabled?.().then(setReduceMotion).catch(() => {});
    return () => spin.removeListener(id);
  }, []);

  // Intro: the card fades in with a small turn so the light sweeps across once
  useEffect(() => {
    if (reduceMotion) return;
    presence.setValue(0);
    spin.setValue(-28);
    Animated.parallel([
      Animated.timing(presence, { toValue: 1, duration: 450, useNativeDriver: false }),
      Animated.spring(spin, { toValue: 0, friction: 5, tension: 30, useNativeDriver: false }),
    ]).start();
  }, [reduceMotion]);

  // Phone tilt -> card tilt. Only while this screen is showing (saves battery).
  useEffect(() => {
    if (!focused || reduceMotion) return;
    let sub;
    let cancelled = false;
    let base = null;
    const smooth = { x: 0, y: 0 };
    Accelerometer.isAvailableAsync()
      .then((ok) => {
        if (!ok || cancelled) return;
        Accelerometer.setUpdateInterval(40);
        sub = Accelerometer.addListener(({ x, y }) => {
          // "Level" is however the phone was held at the start; it slowly follows
          // so the card always comes back to rest
          if (!base) base = { x, y };
          base.x += (x - base.x) * 0.02;
          base.y += (y - base.y) * 0.02;
          smooth.x += (clamp((x - base.x) * 2.5, -1, 1) - smooth.x) * 0.3;
          smooth.y += (clamp((y - base.y) * 2.5, -1, 1) - smooth.y) * 0.3;
          tiltX.setValue(smooth.x);
          tiltY.setValue(smooth.y);
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      sub?.remove();
      tiltX.setValue(0);
      tiltY.setValue(0);
    };
  }, [focused, reduceMotion]);

  const settle = (target) =>
    Animated.spring(spin, { toValue: target, friction: 6, tension: 40, useNativeDriver: false }).start();
  const flip = () => settle(Math.round(spinNow.current / 180) * 180 + 180);
  if (flipRef) flipRef.current = flip;

  // Sideways drag spins the card; up/down drags still scroll the page
  const start = useRef(0);
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderGrant: () => {
        spin.stopAnimation();
        start.current = spinNow.current;
      },
      onPanResponderMove: (_, g) => spin.setValue(start.current + g.dx * 0.8),
      onPanResponderRelease: (_, g) => settle(Math.round((spinNow.current + g.vx * 140) / 180) * 180),
      onPanResponderTerminate: () => settle(Math.round(spinNow.current / 180) * 180),
      onPanResponderTerminationRequest: () => false,
    })
  ).current;

  // Which side faces you, and how far the light band has travelled
  const turn = Animated.modulo(Animated.add(spin, 90), 360); // 0–180 = front
  const frontOpacity = turn.interpolate({ inputRange: [0, 179.9, 180, 360], outputRange: [1, 1, 0, 0] });
  const backOpacity = turn.interpolate({ inputRange: [0, 179.9, 180, 360], outputRange: [0, 0, 1, 1] });
  const spinLight = Animated.modulo(spin, 360).interpolate({
    inputRange: [0, 90, 180, 270, 360],
    outputRange: [0, 1.6, 0, -1.6, 0],
  });
  const light = Animated.add(tiltX, spinLight);
  const shineX = light.interpolate({ inputRange: [-1.6, 1.6], outputRange: [-width, width * 0.9] });
  const glare = tiltY.interpolate({ inputRange: [-1, 0, 1], outputRange: [0.3, 0, 0.3] });

  const rotateY = deg(Animated.add(spin, Animated.multiply(tiltX, TILT_DEG)));
  const rotateYBack = deg(Animated.add(Animated.add(spin, 180), Animated.multiply(tiltX, TILT_DEG)));
  const rotateX = tiltY.interpolate({ inputRange: [-1, 1], outputRange: [`${TILT_DEG * 0.7}deg`, `-${TILT_DEG * 0.7}deg`] });
  const lift = presence.interpolate({ inputRange: [0, 1], outputRange: [14, 0] });

  const face = (rotate, opacity) => [
    styles.face,
    { width, height, opacity: Animated.multiply(opacity, presence) },
    { transform: [{ perspective: 900 }, { translateY: lift }, { rotateX }, { rotateY: rotate }] },
  ];

  const Metal = (
    <>
      <LinearGradient colors={m.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      {/* brushed grain */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {Array.from({ length: 18 }).map((_, i) => (
          <View key={i} style={[styles.grain, { top: (i + 0.5) * (height / 18), opacity: i % 3 ? 0.05 : 0.09 }]} />
        ))}
      </View>
      {/* light band that sweeps across as the card turns */}
      <Animated.View pointerEvents="none" style={[styles.shineWrap, { width: width * 0.55, height: height * 2.2, top: -height * 0.6, transform: [{ translateX: shineX }, { rotate: '22deg' }] }]}>
        <LinearGradient
          colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.38)', 'rgba(255,255,255,0)']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
      {/* soft glare when tipped forwards or back */}
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: glare }]}>
        <LinearGradient colors={['rgba(255,255,255,0.5)', 'rgba(255,255,255,0)']} start={{ x: 0, y: 0 }} end={{ x: 0.6, y: 0.7 }} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.rim]} />
    </>
  );

  return (
    <View style={{ width, height }} {...pan.panHandlers}>
      {/* Front */}
      <Animated.View style={face(rotateY, frontOpacity)}>
        <Pressable onPress={flip} style={StyleSheet.absoluteFill} accessible={false}>
          {Metal}
        </Pressable>
        <View style={styles.content} pointerEvents="box-none">
          <View style={styles.header} pointerEvents="none">
            <View style={styles.badge}>
              <Ionicons name={badgeIcon} size={15} color={m.ink} />
              <Text style={[styles.badgeText, { color: m.ink }]}>{badge}</Text>
            </View>
            <View style={styles.status}>
              <View style={[styles.dot, { backgroundColor: statusDot }]} />
              <Text style={[styles.statusText, { color: m.muted }]}>{status}</Text>
            </View>
          </View>

          <View style={styles.identity} pointerEvents="none">
            <Text style={[styles.title, { color: m.ink }]} numberOfLines={1}>
              {title}
            </Text>
            {subtitle ? (
              <Text style={[styles.subtitle, { color: m.muted }]} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>

          <View style={styles.footer} pointerEvents="box-none">
            <View style={styles.flex} pointerEvents="none">
              <Text style={[styles.idLabel, { color: m.muted }]}>{idLabel}</Text>
              <Text style={[styles.idValue, { color: m.ink }]} numberOfLines={1}>
                {idValue}
              </Text>
            </View>
            {tile && (
              <Pressable
                onPress={tile.onPress}
                disabled={!tile.onPress}
                style={({ pressed }) => [styles.tile, { backgroundColor: m.tile }, pressed && styles.pressed]}
                accessibilityRole={tile.onPress ? 'button' : 'image'}
                accessibilityLabel={tile.label}
                hitSlop={4}
              >
                <Ionicons name={tile.icon} size={22} color={m.ink} />
              </Pressable>
            )}
          </View>
        </View>
      </Animated.View>

      {/* Back */}
      <Animated.View style={face(rotateYBack, backOpacity)} pointerEvents="box-none">
        <Pressable onPress={flip} style={StyleSheet.absoluteFill} accessible={false}>
          {Metal}
        </Pressable>
        <View style={[styles.stripe, { backgroundColor: m.stripe }]} pointerEvents="none" />
        <View style={[styles.content, styles.backContent]} pointerEvents="none">
          <Text style={[styles.brand, { color: m.ink }]}>RoommateIQ</Text>
          <View style={styles.backRows}>
            {back.map((row) => (
              <View key={row.label} style={styles.backRow}>
                <Text style={[styles.idLabel, { color: m.muted }]}>{row.label}</Text>
                <Text style={[styles.backValue, { color: m.ink }]} numberOfLines={1}>
                  {row.value}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  face: {
    position: 'absolute',
    top: 0,
    left: 0,
    borderRadius: 22,
    overflow: 'hidden',
    backfaceVisibility: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  grain: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: '#ffffff' },
  shineWrap: { position: 'absolute', left: 0 },
  rim: { borderRadius: 22, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.22)' },
  content: { flex: 1, padding: 18 },
  header: { flexDirection: 'row', alignItems: 'center' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  badgeText: { fontSize: 13, fontWeight: '700', letterSpacing: 0.3 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 6, marginLeft: 'auto' },
  dot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { fontSize: 13, fontWeight: '600' },
  identity: { marginTop: 'auto' },
  title: { fontSize: 22, fontWeight: '700', letterSpacing: -0.3 },
  subtitle: { fontSize: 13, marginTop: 2 },
  footer: { flexDirection: 'row', alignItems: 'flex-end', gap: 14, marginTop: 14 },
  idLabel: { fontSize: 11, fontWeight: '600', letterSpacing: 0.3 },
  idValue: { fontSize: 16, fontFamily: MONO, letterSpacing: 1, marginTop: 3 },
  tile: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  stripe: { position: 'absolute', left: 0, right: 0, top: 26, height: 38 },
  backContent: { paddingTop: 76 },
  brand: { position: 'absolute', right: 18, bottom: 16, fontSize: 13, fontWeight: '800', letterSpacing: 0.5 },
  backRows: { gap: 8 },
  backRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  backValue: { fontSize: 14, fontWeight: '700', flexShrink: 1, textAlign: 'right' },
});
