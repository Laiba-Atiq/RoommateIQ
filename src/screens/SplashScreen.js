import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import COLORS from '../constants/colors';
import useReduceMotion from '../hooks/useReduceMotion';

// First screen shown when the app opens.
// Deep Burgundy background with the logo, then moves on to Welcome.
//
// HCI notes
//  - Kept short (2 s) and can be skipped with a tap (user control,
//    don't waste the user's time).
//  - Logo animation is skipped when "Reduce motion" is on (universal design).
//  - replace() so the back button can't return here (navigation).
const SPLASH_DURATION_MS = 2000;

export default function SplashScreen({ navigation }) {
  const reduceMotion = useReduceMotion();
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.85)).current;
  const left = useRef(false);

  const goNext = () => {
    if (left.current) return;
    left.current = true;
    navigation.replace('Welcome');
  };

  useEffect(() => {
    if (reduceMotion) {
      fade.setValue(1);
      scale.setValue(1);
    } else {
      Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1, friction: 6, useNativeDriver: true }),
      ]).start();
    }
    const timer = setTimeout(goNext, SPLASH_DURATION_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduceMotion]);

  return (
    <Pressable
      style={styles.container}
      onPress={goNext}
      accessibilityRole="button"
      accessibilityLabel="RoommateIQ. Tap to continue"
    >
      <StatusBar style="light" />
      <Animated.Image
        source={require('../../assets/images/brand/roommateiq-logo-v2.png')}
        style={[styles.logo, { opacity: fade, transform: [{ scale }] }]}
        resizeMode="contain"
      />
    </Pressable>
  );
}

const LOGO_SIZE = 220;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.deepBurgundy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
  },
});
