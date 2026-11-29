import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../../constants/colors';
import useReduceMotion from '../../../hooks/useReduceMotion';
import haptic from '../../../a11y/haptics';

// FuseButton (after React Bits' FuseButton, rebuilt for React Native).
// Press it and the action happens; the button turns into "Undo" while a fuse
// burns along its edge. Tap anywhere on it before the fuse runs out to take the
// action back. When the fuse is gone the button settles.
//
// HCI notes
//  - Easy reversal of actions (Shneiderman) without an "Are you sure?" step.
//  - Visibility of system status: the shrinking fuse shows how long Undo lasts.
//  - The whole button is the Undo target (Fitts' law), at least 44 pt tall.
//  - Screen readers hear what happened and that Undo is available.
//  - Reduce motion: faces swap instantly; the fuse still shows the time left.
//
// The web original can burn round the whole outline; without SVG in Expo Go we
// use its "bottom" / "top" line variants.
const SIZES = {
  sm: { height: 36, font: 13, icon: 16, pad: 14 },
  md: { height: 44, font: 15, icon: 18, pad: 18 },
  lg: { height: 52, font: 16, icon: 20, pad: 20 },
};

export default function FuseButton({
  label,
  undoLabel = 'Undo',
  doneLabel,
  icon,
  doneIcon = 'checkmark',
  color = COLORS.offWhite,
  background = COLORS.deepBurgundy,
  borderColor,
  fuseColor = COLORS.softCyan, // bright line that burns down while Undo is on offer
  size = 'md',
  radius = 14,
  undoWindow = 4000,
  fuse = 'bottom',
  fuseThickness = 3,
  crossfadeMs = 200,
  commitOn = 'press', // 'press': act now, Undo reverts · 'fuseEnd': act only when the fuse runs out
  settle = 'reset', // 'reset': back to the idle face · 'stay': keep the done face
  disabled = false,
  iconOnly = false, // idle face shows just the icon (label is still read out); widens to "Undo" while armed
  onCommit,
  onUndo,
  onFuseEnd,
  onPhaseChange,
  accessibilityHint,
  style,
}) {
  const reduce = useReduceMotion();
  const s = SIZES[size] ?? SIZES.md;
  const [phase, setPhase] = useState('idle'); // idle | armed | settled
  const face = useRef(new Animated.Value(0)).current; // 0 = idle face, 1 = undo face
  const burn = useRef(new Animated.Value(1)).current; // 1 = full fuse, 0 = burnt out
  const mounted = useRef(true);
  const phaseRef = useRef('idle');
  const committed = useRef(false);
  // always call the latest callbacks (they may close over newer state)
  const cb = useRef({});
  cb.current = { onCommit, onUndo, onFuseEnd, onPhaseChange, commitOn };

  const go = (next) => {
    phaseRef.current = next;
    if (mounted.current) setPhase(next);
    cb.current.onPhaseChange?.(next);
  };

  const showFace = (to) => {
    if (reduce) face.setValue(to);
    else Animated.timing(face, { toValue: to, duration: crossfadeMs, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
  };

  // Leaving the screen while a "fuseEnd" action is still burning: do it now,
  // the way a sent email goes out if you close the undo bar.
  useEffect(() => {
    mounted.current = true; // (set again: React may run effects twice in development)
    return () => {
      mounted.current = false;
      burn.stopAnimation();
      if (phaseRef.current === 'armed' && cb.current.commitOn === 'fuseEnd' && !committed.current) {
        committed.current = true;
        cb.current.onCommit?.('fuseEnd');
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const arm = () => {
    haptic.warning(); // it will happen unless you tap Undo
    committed.current = false;
    go('armed');
    if (commitOn === 'press') {
      committed.current = true;
      onCommit?.('press');
    }
    AccessibilityInfo.announceForAccessibility?.(
      `${doneLabel ?? label}. Undo available for ${Math.round(undoWindow / 1000)} seconds.`
    );
    showFace(1);
    burn.setValue(1);
    Animated.timing(burn, { toValue: 0, duration: undoWindow, easing: Easing.linear, useNativeDriver: false }).start(({ finished }) => {
      if (!finished || phaseRef.current !== 'armed') return;
      if (cb.current.commitOn === 'fuseEnd' && !committed.current) {
        committed.current = true;
        haptic.medium(); // done
        cb.current.onCommit?.('fuseEnd');
      }
      cb.current.onFuseEnd?.();
      if (!mounted.current) return;
      if (settle === 'stay') go('settled');
      else {
        go('idle');
        showFace(0);
      }
    });
  };

  const undo = () => {
    haptic.light();
    burn.stopAnimation();
    go('idle');
    showFace(0);
    // with 'fuseEnd' nothing has happened yet, so Undo just cancels it
    if (committed.current) onUndo?.();
    committed.current = false;
    AccessibilityInfo.announceForAccessibility?.('Undone');
  };

  const armed = phase === 'armed';
  const settled = phase === 'settled';
  const idleOpacity = face.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  const idleScale = face.interpolate({ inputRange: [0, 1], outputRange: [1, 0.92] });
  const undoScale = face.interpolate({ inputRange: [0, 1], outputRange: [1.08, 1] });
  const fuseWidth = burn.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <Pressable
      onPress={armed ? undo : arm}
      disabled={settled || (disabled && !armed)}
      accessibilityRole="button"
      accessibilityLabel={armed ? `${undoLabel}: ${doneLabel ?? label}` : settled ? doneLabel : label}
      accessibilityHint={armed ? 'Takes the action back' : accessibilityHint}
      accessibilityState={{ disabled: settled || (disabled && !armed) }}
      style={({ pressed }) => [
        styles.pill,
        {
          minHeight: s.height,
          paddingHorizontal: s.pad,
          borderRadius: radius,
          backgroundColor: background,
          borderColor: borderColor ?? background,
        },
        disabled && !armed && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}
    >
      {/* idle (or settled "done") face */}
      {/* the face that's showing sets the button's size; the other one lies over it */}
      <Animated.View style={[armed && StyleSheet.absoluteFill, styles.face, { opacity: idleOpacity, transform: [{ scale: idleScale }] }]}>
        {(settled ? doneIcon : icon) && <Ionicons name={settled ? doneIcon : icon} size={s.icon} color={color} />}
        {!(iconOnly && !settled) && (
          <Text style={[styles.label, { color, fontSize: s.font }]} numberOfLines={1}>
            {settled ? doneLabel : label}
          </Text>
        )}
      </Animated.View>

      {/* undo face */}
      <Animated.View
        pointerEvents="none"
        style={[!armed && StyleSheet.absoluteFill, styles.face, { opacity: face, transform: [{ scale: undoScale }] }, !armed && styles.clip]}
      >
        <Ionicons name="arrow-undo" size={s.icon} color={color} />
        <Text style={[styles.label, { color, fontSize: s.font }]} numberOfLines={1}>
          {undoLabel}
        </Text>
      </Animated.View>

      {/* the fuse: burns from the right end towards the left (clockwise along the bottom) */}
      {armed && (
        <View pointerEvents="none" style={[styles.track, fuse === 'top' ? { top: 0 } : { bottom: 0 }, { height: fuseThickness }]}>
          <Animated.View style={[styles.fuse, { width: fuseWidth, backgroundColor: fuseColor, shadowColor: fuseColor }]}>
            <View style={[styles.spark, { width: fuseThickness * 2.5, height: fuseThickness * 2.5, borderRadius: fuseThickness * 2, top: -fuseThickness * 0.75, backgroundColor: fuseColor, shadowColor: fuseColor }]} />
          </Animated.View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: { overflow: 'hidden', borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  face: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  label: { fontWeight: '700' },
  clip: { overflow: 'hidden' },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.45 },
  track: { position: 'absolute', left: 0, right: 0 },
  // neon glow round the burning line and its spark (iOS and web; Android shows the plain line)
  fuse: { height: '100%', shadowOpacity: 1, shadowRadius: 6, shadowOffset: { width: 0, height: 0 } },
  spark: { position: 'absolute', right: -2, shadowOpacity: 1, shadowRadius: 8, shadowOffset: { width: 0, height: 0 } },
});
