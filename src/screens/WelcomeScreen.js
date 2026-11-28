import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../constants/colors';
import AuthButton from '../components/AuthButton';
import useReduceMotion from '../hooks/useReduceMotion';

// Landing screen: choose Log in or Create account.
// Top half: "Cozy Homecoming" GIF on Deep Burgundy (assets/animations/cozy-homecoming.gif).
// Bottom half: Off White sheet with exactly two choices.
//
// HCI notes
//  - Two clear choices, no duplicates (aesthetic & minimalist design).
//    Door = Log in (come back home), Key = Create account (get your key).
//    The same symbols appear in each screen's header (consistency).
//  - Primary action is filled and sits lowest, nearest the thumb (Fitts' law).
//  - Title is shown straight away instead of waiting for the animation to end,
//    so it never goes missing if the animation can't load (visibility).
//  - With "Reduce motion" on, the GIF shows a still frame (universal design).
//  - Privacy reassurance up front for first-time renters (project doc: trust & safety).
export default function WelcomeScreen({ navigation }) {
  const reduceMotion = useReduceMotion();
  const sheet = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduceMotion) {
      sheet.setValue(1);
      return;
    }
    Animated.timing(sheet, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, [sheet, reduceMotion]);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Upper half: animation + brand */}
      <SafeAreaView edges={['top']} style={styles.top}>
        <Image
          source={require('../../assets/animations/cozy-homecoming.gif')}
          style={styles.animation}
          contentFit="contain"
          autoplay={!reduceMotion}
          accessible
          accessibilityLabel="Illustration: two housemates relaxing outside their cosy home"
        />
        <Text style={styles.appName} accessibilityRole="header">
          RoommateIQ
        </Text>
        <Text style={styles.tagline}>Find a home. Find your people.</Text>
      </SafeAreaView>

      {/* Lower half: the two choices */}
      <Animated.View
        style={[
          styles.sheet,
          {
            opacity: sheet,
            transform: [{ translateY: sheet.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }],
          },
        ]}
      >
        <SafeAreaView edges={['bottom']} style={styles.sheetInner}>
          <Text style={styles.heading}>Welcome home</Text>
          <Text style={styles.subheading}>Log in, or create an account to find your best-matched roommate.</Text>

          <View style={styles.buttons}>
            <AuthButton
              title="Log in"
              icon="door-open"
              onPress={() => navigation.navigate('EmailLogin')}
              accessibilityHint="For people who already have an account"
            />
            <AuthButton
              title="Create account"
              icon="key-variant"
              variant="primary"
              onPress={() => navigation.navigate('SignUp')}
              accessibilityHint="Takes about 2 minutes, in 3 short steps"
            />
          </View>

          <View style={styles.privacy}>
            <Ionicons name="shield-checkmark-outline" size={18} color={COLORS.muted} />
            <Text style={styles.privacyText}>
              Your contact details stay private until you choose to share them.
            </Text>
          </View>
        </SafeAreaView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.deepBurgundy,
  },
  top: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  animation: {
    // GIF is 439 × 390
    width: '82%',
    maxWidth: 340,
    aspectRatio: 439 / 390,
    flexShrink: 1,
    // Rounded so the GIF's ground strip reads as a deliberate card edge
    borderRadius: 24,
    overflow: 'hidden',
  },
  appName: {
    marginTop: 12,
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.offWhite,
    letterSpacing: 0.5,
  },
  tagline: {
    marginTop: 4,
    fontSize: 15,
    color: COLORS.offWhite,
    opacity: 0.9,
  },
  sheet: {
    backgroundColor: COLORS.offWhite,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  sheetInner: {
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 16,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.charcoal,
  },
  subheading: {
    marginTop: 6,
    fontSize: 15,
    lineHeight: 21,
    color: COLORS.muted,
  },
  buttons: {
    marginTop: 24,
    gap: 14,
  },
  privacy: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    gap: 8,
  },
  privacyText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.muted,
  },
});
