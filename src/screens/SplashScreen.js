import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import COLORS from '../constants/colors';

// First screen shown when the app opens (before Login / Register).
// Plain Deep Burgundy background with the logo placed directly on top.
// After 3 seconds it moves on to the Welcome (login / register) screen.
const SPLASH_DURATION_MS = 3000;

export default function SplashScreen({ navigation }) {
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 6, useNativeDriver: true }),
    ]).start();

    // replace() so the back button can't return to the splash screen
    const timer = setTimeout(() => navigation.replace('Welcome'), SPLASH_DURATION_MS);
    return () => clearTimeout(timer);
  }, [fade, scale, navigation]);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Animated.Image
        source={require('../../assets/images/roommateiq-logo-v2.png')}
        style={[styles.logo, { opacity: fade, transform: [{ scale }] }]}
        resizeMode="contain"
      />
    </View>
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
