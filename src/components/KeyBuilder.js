import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../constants/colors';
import useReduceMotion from '../hooks/useReduceMotion';

// A Soft Cyan key that forms piece by piece as the "Your key" step is filled in.
//
//   bow    (round head)  <- email is valid
//   shaft  (long stem)   <- password has 8+ characters
//   teeth                <- password includes a number
//   ready  (sparkle + tilt, "ready to turn") <- terms ticked
//
// HCI notes
//  - Visibility of system status: you can see how much of the step is done,
//    and the dashed outline shows what's still missing (recognition, not recall).
//  - Real-world metaphor: you are literally making the key you'll log in with.
//  - Never colour alone: missing parts are dashed outlines, done parts are
//    filled with a dark outline, plus the "x of 4 parts" caption (which screen
//    readers announce).
//  - Reduce motion: parts appear without the pop / tilt.

const W = 156;
const H = 64;

function Part({ style, anim, ghostStyle }) {
  return (
    <>
      <View style={[styles.ghost, style, ghostStyle]} />
      <Animated.View
        style={[
          styles.solid,
          style,
          { opacity: anim, transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] },
        ]}
        pointerEvents="none"
      />
    </>
  );
}

export default function KeyBuilder({ bow, shaft, teeth, ready }) {
  const reduceMotion = useReduceMotion();
  const a = {
    bow: useRef(new Animated.Value(bow ? 1 : 0)).current,
    shaft: useRef(new Animated.Value(shaft ? 1 : 0)).current,
    teeth: useRef(new Animated.Value(teeth ? 1 : 0)).current,
    ready: useRef(new Animated.Value(ready ? 1 : 0)).current,
  };
  const parts = { bow, shaft, teeth, ready };

  useEffect(() => {
    Object.entries(parts).forEach(([k, on]) => {
      if (reduceMotion) a[k].setValue(on ? 1 : 0);
      else if (on) Animated.spring(a[k], { toValue: 1, friction: 5, tension: 140, useNativeDriver: true }).start();
      else Animated.timing(a[k], { toValue: 0, duration: 150, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
    });
  }, [bow, shaft, teeth, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const count = [bow, shaft, teeth, ready].filter(Boolean).length;
  const tilt = a.ready.interpolate({ inputRange: [0, 1], outputRange: ['0deg', reduceMotion ? '0deg' : '-12deg'] });

  return (
    <View
      style={styles.wrap}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Your key: ${count} of 4 parts${count === 4 ? ', ready' : ''}`}
      accessibilityValue={{ min: 0, max: 4, now: count }}
    >
      <Animated.View style={[styles.key, { transform: [{ rotate: tilt }] }]}>
        {/* shaft and teeth first, so the round head sits on top of the joint */}
        <Part done={shaft} anim={a.shaft} style={styles.shaft} />
        <Part done={teeth} anim={a.teeth} style={styles.tooth1} />
        <Part done={teeth} anim={a.teeth} style={styles.tooth2} />
        <Part done={bow} anim={a.bow} style={styles.bow} />
        {/* the hole in the head */}
        <View style={[styles.hole, bow ? styles.holeDone : styles.holeGhost]} />
      </Animated.View>

      <Animated.View
        style={[
          styles.sparkle,
          { opacity: a.ready, transform: [{ scale: a.ready.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }] },
        ]}
      >
        <Ionicons name="sparkles" size={20} color={COLORS.cyanDeep} />
      </Animated.View>

      <Text style={styles.caption}>{count === 4 ? 'Your key is ready' : `Your key: ${count} of 4 parts`}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: W + 24,
    marginBottom: 14,
  },
  key: {
    width: W,
    height: H,
  },
  ghost: {
    position: 'absolute',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: COLORS.ashGrey,
    backgroundColor: 'transparent',
  },
  solid: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: COLORS.cyanDeep,
    backgroundColor: COLORS.softCyan,
  },
  bow: {
    left: 0,
    top: 6,
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  hole: {
    position: 'absolute',
    left: 17,
    top: 23,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.offWhite,
    borderWidth: 2,
  },
  holeGhost: {
    borderColor: COLORS.ashGrey,
    borderStyle: 'dashed',
  },
  holeDone: {
    borderColor: COLORS.cyanDeep,
  },
  shaft: {
    left: 44,
    top: 25,
    width: W - 44,
    height: 13,
    borderRadius: 4,
  },
  tooth1: {
    left: W - 40,
    top: 36,
    width: 12,
    height: 17,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  tooth2: {
    left: W - 20,
    top: 36,
    width: 12,
    height: 12,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  sparkle: {
    position: 'absolute',
    left: W + 2,
    top: 0,
  },
  caption: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.muted,
  },
});
