import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import LottieView from 'lottie-react-native';
import COLORS from '../../../constants/colors';
import useReduceMotion from '../../../hooks/useReduceMotion';

// Animated icons for the Household tools (Expenses, Chores, Maintenance), all on the
// same soft neutral tile so the page feels alive without getting loud.
//
//  - Expenses: notes and coins stack up (assets/animations/household/money.json)
//  - Chores: a broom sweeps, dust puffs, then a sparkle (broom.json, made for this app)
//  - Maintenance: a wrench turns the nut and stops on the nut (wrench.json)
//
// HCI notes
//  - Each plays ONCE, slowly, and stops on its finished frame: motion draws the eye
//    when the page opens, then gets out of the way (no endless looping).
//  - Purely decorative: hidden from screen readers (the card says what it is).
//  - Reduce motion: the finished frame is shown straight away, no animation.
export const TOOL_LOOK = {
  Expenses: { src: require('../../../../assets/animations/household/money.json') },
  Chores: { src: require('../../../../assets/animations/household/broom.json') },
  Maintenance: { src: require('../../../../assets/animations/household/wrench.json') },
};
const SPEED = 0.6;

export default function ToolAnimation({ tool, size = 64, delay = 0 }) {
  const reduce = useReduceMotion();
  const look = TOOL_LOOK[tool];
  // tile pops in gently, then the animation inside starts (staggered per card) and plays once
  const pop = useRef(new Animated.Value(reduce ? 1 : 0)).current;
  const [go, setGo] = useState(false);
  useEffect(() => {
    if (reduce) { pop.setValue(1); return undefined; }
    const t = setTimeout(() => setGo(true), delay + 150);
    Animated.timing(pop, { toValue: 1, duration: 420, delay, easing: Easing.out(Easing.back(1.6)), useNativeDriver: true }).start();
    return () => clearTimeout(t);
  }, [reduce]);
  if (!look) return null;
  return (
    <Animated.View
      style={[styles.tile, { width: size, height: size, borderRadius: size * 0.28, backgroundColor: COLORS.burgundyTint, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {(reduce || go) && (
        <LottieView
          key={reduce ? 'still' : 'play'}
          source={look.src}
          autoPlay={!reduce}
          loop={false}
          speed={SPEED}
          progress={reduce ? 1 : undefined}
          style={{ width: size * 0.9, height: size * 0.9 }}
        />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
