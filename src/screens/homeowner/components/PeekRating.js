import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, PanResponder, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../../constants/colors';
import useReduceMotion from '../../../hooks/useReduceMotion';
import haptic from '../../../a11y/haptics';

// PeekRating (after React Bits' PeekRating, rebuilt for React Native).
// Touch the stars and slide: every star up to your finger lifts and lights,
// the one under your finger grows a little, and a tip above it says what that
// rating means ("Good"). Let go to commit, and that star pops once.
// Tapping the current rating again clears it.
//
// HCI notes
//  - Feedback before commitment: you see the rating and its meaning before you let go.
//  - Labels in words, not just stars (recognition over recall, never colour alone).
//  - Every star is a 44 pt target (Fitts' law); screen readers get an adjustable
//    control (swipe up / down to change).
//  - Reduce motion: no lift or pop, the colour change alone shows the preview.
const SHAPES = { star: 'star', heart: 'heart', bolt: 'flash' };

export default function PeekRating({
  value,
  defaultValue = 0,
  onChange,
  onPreview,
  count = 5,
  shape = 'star',
  labels = [],
  activeColor = COLORS.vermilion,
  idleColor = COLORS.muted, // unlit outline still needs 3:1 contrast on off-white
  tipColor = COLORS.charcoal,
  tipTextColor = COLORS.offWhite,
  size = 32,
  lift = 6,
  magnify = 1.15,
  riseDuration = 320,
  popScale = 1.3,
  showTip = true,
  allowClear = true,
  readOnly = false,
  disabled = false,
  ariaLabel = 'Rating',
  style,
}) {
  const reduce = useReduceMotion();
  const controlled = value != null;
  const [inner, setInner] = useState(defaultValue);
  const current = controlled ? value : inner;
  const [preview, setPreview] = useState(null); // slot (1..count) under the finger, or null
  const slot = Math.max(44, size + 12); // each star's touch target
  const icon = SHAPES[shape] ?? 'star';

  const rise = useRef(Array.from({ length: count }, () => new Animated.Value(0))).current;
  const grow = useRef(Array.from({ length: count }, () => new Animated.Value(1))).current;
  const tipX = useRef(new Animated.Value(0)).current;
  const tipOn = useRef(new Animated.Value(0)).current;

  const latest = useRef({});
  latest.current = { current, preview, onChange, onPreview, allowClear, controlled };

  // lift and light every star up to the previewed one
  useEffect(() => {
    rise.forEach((r, i) => {
      const up = preview != null && i < preview && !reduce ? 1 : 0;
      Animated.timing(r, { toValue: up, duration: riseDuration, easing: Easing.out(Easing.back(1.6)), useNativeDriver: true }).start();
    });
    grow.forEach((g, i) => {
      const big = preview != null && i === preview - 1 && !reduce ? magnify : 1;
      Animated.timing(g, { toValue: big, duration: riseDuration * 0.6, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
    });
    if (preview != null) {
      Animated.timing(tipX, { toValue: (preview - 0.5) * slot, duration: reduce ? 0 : riseDuration, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    }
    Animated.timing(tipOn, { toValue: preview != null ? 1 : 0, duration: 150, useNativeDriver: true }).start();
  }, [preview]); // eslint-disable-line react-hooks/exhaustive-deps

  const slotAt = (x) => Math.min(count, Math.max(1, Math.ceil(x / slot)));

  const setPreviewSlot = (n) => {
    if (n === latest.current.preview) return;
    latest.current.preview = n;
    setPreview(n);
    latest.current.onPreview?.(n);
  };

  const commit = (n) => {
    const { current: cur, allowClear: clear, controlled: ctl, onChange: change } = latest.current;
    const next = clear && n === cur ? 0 : n;
    if (!ctl) setInner(next);
    change?.(next);
    if (next > 0) haptic.success();
    if (next > 0 && !reduce && popScale > 1) {
      const g = grow[next - 1];
      g.setValue(1);
      Animated.sequence([
        Animated.timing(g, { toValue: popScale, duration: 140, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.spring(g, { toValue: 1, friction: 4, useNativeDriver: true }),
      ]).start();
    }
  };

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      // keep the slide even if the page wants to scroll sideways
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => setPreviewSlot(slotAt(e.nativeEvent.locationX)),
      onPanResponderMove: (e, g) => setPreviewSlot(slotAt(g.x0 - startX.current + g.dx)),
      onPanResponderRelease: () => {
        const n = latest.current.preview;
        setPreviewSlot(null);
        if (n) commit(n);
      },
      onPanResponderTerminate: () => setPreviewSlot(null),
    })
  ).current;

  // page x of the row's left edge, so moves can be turned into a slot
  const rowRef = useRef(null);
  const startX = useRef(0);
  const measure = () => rowRef.current?.measure?.((x, y, w, h, pageX) => (startX.current = pageX ?? 0));

  const shown = preview ?? current;
  const word = (n) => labels[n - 1] ?? `${n}`;
  const interactive = !readOnly && !disabled;

  return (
    <View style={[styles.wrap, disabled && styles.disabled, style]}>
      {showTip && interactive && (
        <Animated.View
          pointerEvents="none"
          importantForAccessibility="no-hide-descendants"
          style={[styles.tip, { backgroundColor: tipColor, opacity: tipOn, transform: [{ translateX: tipX }, { translateX: -50 }] }]}
        >
          <Text style={[styles.tipText, { color: tipTextColor }]} numberOfLines={1}>
            {preview ? word(preview) : ''}
          </Text>
          <View style={[styles.tipArrow, { borderTopColor: tipColor }]} />
        </Animated.View>
      )}

      <View
        ref={rowRef}
        onLayout={measure}
        onTouchStart={measure}
        style={styles.row}
        {...(interactive ? pan.panHandlers : {})}
        accessible
        accessibilityRole={readOnly ? 'image' : 'adjustable'}
        accessibilityLabel={`${ariaLabel}: ${current ? `${current} of ${count}${labels[current - 1] ? `, ${labels[current - 1]}` : ''}` : 'not rated'}`}
        accessibilityState={{ disabled }}
        accessibilityActions={interactive ? [{ name: 'increment' }, { name: 'decrement' }] : undefined}
        onAccessibilityAction={(e) => {
          const n = e.nativeEvent.actionName === 'increment' ? Math.min(count, current + 1) : Math.max(0, current - 1);
          if (!controlled) setInner(n);
          onChange?.(n);
          AccessibilityInfo.announceForAccessibility?.(n ? `${n} of ${count}, ${word(n)}` : 'Not rated');
        }}
      >
        {rise.map((r, i) => {
          const on = i < shown;
          return (
            <View key={i} pointerEvents="none" style={[styles.slot, { width: slot, height: slot }]}>
              <Animated.View
                style={{
                  transform: [
                    { translateY: r.interpolate({ inputRange: [0, 1], outputRange: [0, -lift] }) },
                    { scale: grow[i] },
                  ],
                }}
              >
                <Ionicons name={on ? icon : `${icon}-outline`} size={size} color={on ? activeColor : idleColor} />
              </Animated.View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: 'flex-start', paddingTop: 34 },
  disabled: { opacity: 0.45 },
  row: { flexDirection: 'row' },
  slot: { alignItems: 'center', justifyContent: 'center' },
  tip: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 100,
    alignItems: 'center',
    justifyContent: 'center',
    height: 26,
    borderRadius: 8,
  },
  tipText: { fontSize: 13, fontWeight: '700' },
  tipArrow: {
    position: 'absolute',
    bottom: -5,
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderTopWidth: 5,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
});
