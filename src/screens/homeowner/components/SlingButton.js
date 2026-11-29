import { useRef, useState } from 'react';
import { Animated, Easing, PanResponder, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import haptic from '../../../a11y/haptics';
import COLORS from '../../../constants/colors';
import useReduceMotion from '../../../hooks/useReduceMotion';

// SlingButton (after React Bits' SlingButton, rebuilt for React Native).
// A send button on an elastic band. Tap it to send, or pull the pad back like a
// slingshot: the band stretches, turns vermilion once it's loaded (with a small
// buzz), and letting go fires the message off with a burst of particles.
// Let go before it's loaded and it just springs back without sending.
// A plain tap sends too, with a small launch so every send is seen.
//
// HCI notes
//  - A plain tap always sends, so the gesture is a bonus, never required.
//  - Feedback: the band's colour and the buzz say "loaded", before you let go.
//  - 48 pt pad (Fitts' law); disabled (dimmed, ignores touches) while the box is empty.
//  - Reduce motion: no fling or particles; it simply sends.
const rand = (lo, hi) => lo + Math.random() * (hi - lo);

export default function SlingButton({
  onSend,
  children,
  padColor = COLORS.deepBurgundy,
  iconColor = COLORS.offWhite,
  accentColor = COLORS.vermilion,
  wellColor = COLORS.ashGrey,
  bandColor = COLORS.muted,
  size = 48,
  strokeWidth = 3,
  armAt = 48,
  maxPull = 160,
  recoil = 0.2,
  flight = 120,
  particles = 14,
  spread = 60,
  axis = 'any', // 'any' | 'horizontal' | 'vertical'
  tapSends = true,
  disabled = false,
  ariaLabel = 'Send',
}) {
  const reduce = useReduceMotion();
  const pos = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const [pull, setPull] = useState(null); // { x, y } while held, for the band
  const [armed, setArmed] = useState(false);
  const [burst, setBurst] = useState(null); // { id, dir: {ux, uy}, parts: [...] }
  const live = useRef({});
  live.current = { onSend, disabled, reduce, tapSends };
  const grip = useRef({ moved: false, armed: false }); // this drag only (survives re-renders)

  // the band gives less the further you pull (never past maxPull)
  const stretch = (raw) => (maxPull * raw) / (maxPull + raw);

  const fire = (ux, uy) => {
    const parts = Array.from({ length: particles }, () => {
      const a = Math.atan2(uy, ux) + ((rand(-0.5, 0.5) * spread) * Math.PI) / 180;
      return { a, reach: flight * rand(0.55, 1.1), size: rand(3, 7), delay: rand(0, 70), duration: rand(380, 600), t: new Animated.Value(0) };
    });
    const id = Date.now();
    setBurst({ id, parts });
    parts.forEach((p) =>
      Animated.timing(p.t, { toValue: 1, duration: p.duration, delay: p.delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start()
    );
    setTimeout(() => setBurst((b) => (b?.id === id ? null : b)), 800);
  };

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !live.current.disabled,
      onMoveShouldSetPanResponder: () => !live.current.disabled,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        pos.stopAnimation();
        pos.setValue({ x: 0, y: 0 });
        grip.current.moved = false;
        grip.current.armed = false;
      },
      onPanResponderMove: (e, g) => {
        let rx = axis === 'vertical' ? g.dx * 0.15 : g.dx;
        let ry = axis === 'horizontal' ? g.dy * 0.15 : g.dy;
        const raw = Math.hypot(rx, ry);
        if (raw > 6) grip.current.moved = true;
        if (!grip.current.moved || live.current.reduce) return;
        const d = stretch(raw);
        const x = (rx / raw) * d;
        const y = (ry / raw) * d;
        pos.setValue({ x, y });
        setPull({ x, y });
        const isArmed = d >= armAt;
        if (isArmed !== grip.current.armed) {
          grip.current.armed = isArmed;
          setArmed(isArmed);
          if (isArmed) haptic.tap();
        }
      },
      onPanResponderRelease: () => {
        const { moved, armed: loaded } = grip.current;
        const still = live.current.reduce;
        const x = pos.x._value;
        const y = pos.y._value;
        setPull(null);
        setArmed(false);
        grip.current.armed = false;
        if (!moved) {
          if (!live.current.tapSends) return;
          if (!still) {
            // a tap launches too: the pad kicks up and particles fly towards the chat
            Animated.sequence([
              Animated.timing(pos, { toValue: { x: 0, y: -10 }, duration: 90, easing: Easing.out(Easing.quad), useNativeDriver: false }),
              Animated.spring(pos, { toValue: { x: 0, y: 0 }, friction: 4 + (1 - recoil) * 4, tension: 180, useNativeDriver: false }),
            ]).start();
            fire(0, -1);
          }
          haptic.success(); // sent
          live.current.onSend?.();
          return;
        }
        if (still) {
          // reduce motion: a pull counts as a press
          haptic.success(); // sent
          live.current.onSend?.();
          return;
        }
        const len = Math.hypot(x, y) || 1;
        // snap back through the seat (a little overshoot), like a released sling
        Animated.spring(pos, {
          toValue: { x: 0, y: 0 },
          velocity: { x: (-x / len) * 8, y: (-y / len) * 8 },
          friction: 4 + (1 - recoil) * 4,
          tension: 180,
          useNativeDriver: false,
        }).start();
        if (loaded) {
          fire(-x / len, -y / len); // particles fly the opposite way to the pull
          haptic.success(); // sent
          live.current.onSend?.();
        }
      },
      onPanResponderTerminate: () => {
        setPull(null);
        setArmed(false);
        Animated.spring(pos, { toValue: { x: 0, y: 0 }, friction: 6, useNativeDriver: false }).start();
      },
    })
  ).current;

  // band: a line from the seat's centre to the pad's centre, thinner as it stretches
  const bandLen = pull ? Math.hypot(pull.x, pull.y) : 0;
  const bandAngle = pull ? Math.atan2(pull.y, pull.x) : 0;
  const bandThick = Math.max(1.5, strokeWidth * (1 - Math.min(bandLen / maxPull, 0.6)));

  return (
    <View style={{ width: size, height: size }}>
      {/* the seat the pad rests in */}
      <View
        pointerEvents="none"
        style={[
          styles.well,
          { width: size, height: size, borderRadius: size / 2, backgroundColor: wellColor, borderColor: armed ? accentColor : 'transparent', borderWidth: strokeWidth },
          !pull && styles.hidden,
        ]}
      />

      {pull && bandLen > 1 && (
        <View
          pointerEvents="none"
          style={[
            styles.band,
            {
              width: bandLen,
              height: bandThick,
              top: size / 2 - bandThick / 2,
              left: size / 2,
              backgroundColor: armed ? accentColor : bandColor,
              transform: [{ translateX: -bandLen / 2 }, { rotate: `${bandAngle}rad` }, { translateX: bandLen / 2 }],
            },
          ]}
        />
      )}

      {/* the particle burst */}
      {burst &&
        burst.parts.map((p, i) => (
          <Animated.View
            key={`${burst.id}-${i}`}
            pointerEvents="none"
            style={[
              styles.particle,
              {
                width: p.size,
                height: p.size,
                borderRadius: p.size,
                top: size / 2 - p.size / 2,
                left: size / 2 - p.size / 2,
                backgroundColor: i % 3 === 0 ? padColor : accentColor,
                opacity: p.t.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 1, 0] }),
                transform: [
                  { translateX: p.t.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(p.a) * p.reach] }) },
                  { translateY: p.t.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(p.a) * p.reach] }) },
                  { scale: p.t.interpolate({ inputRange: [0, 1], outputRange: [1, 0.4] }) },
                ],
              },
            ]}
          />
        ))}

      {/* the pad */}
      <Animated.View
        {...pan.panHandlers}
        accessible
        accessibilityRole="button"
        accessibilityLabel={ariaLabel}
        accessibilityHint="Tap to send, or pull back and let go"
        accessibilityState={{ disabled }}
        onAccessibilityTap={() => !disabled && onSend?.()}
        style={[
          styles.pad,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: disabled ? COLORS.ashGrey : padColor,
            transform: pos.getTranslateTransform(),
          },
        ]}
      >
        {children ?? <Ionicons name="send" size={size * 0.42} color={disabled ? COLORS.charcoal : iconColor} />}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  well: { position: 'absolute', top: 0, left: 0 },
  hidden: { opacity: 0 },
  band: { position: 'absolute', borderRadius: 2 },
  particle: { position: 'absolute' },
  pad: { alignItems: 'center', justifyContent: 'center', zIndex: 2 },
});
