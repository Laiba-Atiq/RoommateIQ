import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';

import COLORS from '../constants/colors';
import LottieView from 'lottie-react-native';
import AuthButton from '../components/AuthButton';

// Login / Register landing screen.
// Top half: Lottie house-building animation on Deep Burgundy
//           (assets/animations/house-build.json).
// Bottom half: Off White sheet with Google, Email and Sign up options.
const GOOGLE_SIGN_IN_URL = 'https://accounts.google.com/signin';

export default function WelcomeScreen({ navigation }) {
  const sheet = useRef(new Animated.Value(0)).current;
  const title = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(sheet, { toValue: 1, duration: 600, useNativeDriver: true }).start();
  }, [sheet]);

  // Called by the house once the roof has landed
  const showTitle = () =>
    Animated.timing(title, { toValue: 1, duration: 500, useNativeDriver: true }).start();

  // Opens Google's sign-in page in an in-app browser.
  // Real Google sign-in (getting the user's account back into the app) needs
  // Google Cloud client IDs + a development build — Expo Go can't do it.
  const onGoogle = () => WebBrowser.openBrowserAsync(GOOGLE_SIGN_IN_URL);
  const onEmail = () => navigation.navigate('EmailLogin');
  const onSignUp = () => navigation.navigate('SignUp');
  const onLogIn = () => navigation.navigate('EmailLogin');

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Upper half: animation */}
      <SafeAreaView edges={['top']} style={styles.top}>
        <LottieView
          source={require('../../assets/animations/house-build.json')}
          autoPlay
          loop={false}
          onAnimationFinish={showTitle}
          style={styles.animation}
        />
        <Animated.View style={[styles.titleBox, { opacity: title }]}>
          <Text style={styles.appName}>RoommateIQ</Text>
          <Text style={styles.tagline}>Find a home. Find your people.</Text>
        </Animated.View>
      </SafeAreaView>

      {/* Lower half: sign-in options */}
      <Animated.View
        style={[
          styles.sheet,
          {
            opacity: sheet,
            transform: [{ translateY: sheet.interpolate({ inputRange: [0, 1], outputRange: [60, 0] }) }],
          },
        ]}
      >
        <SafeAreaView edges={['bottom']} style={styles.sheetInner}>
          <Text style={styles.heading}>Welcome</Text>
          <Text style={styles.subheading}>Sign in to start finding your match</Text>

          <View style={styles.buttons}>
            <AuthButton title="Continue with Google" icon="google" onPress={onGoogle} />
            <AuthButton title="Continue with Email" icon="envelope" onPress={onEmail} />

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            <AuthButton title="Sign up" variant="primary" onPress={onSignUp} />
          </View>

          <Text style={styles.footer}>
            Already have an account?{' '}
            <Text style={styles.link} onPress={onLogIn}>
              Log in
            </Text>
          </Text>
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
  },
  animation: {
    // Lottie canvas is 650 x 400
    width: 320,
    height: (320 * 400) / 650,
  },
  titleBox: {
    alignItems: 'center',
    marginTop: 20,
  },
  appName: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.offWhite,
    letterSpacing: 0.5,
  },
  tagline: {
    marginTop: 4,
    fontSize: 14,
    color: COLORS.softCyan,
  },
  sheet: {
    flex: 1,
    backgroundColor: COLORS.offWhite,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  sheetInner: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 12,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.charcoal,
  },
  subheading: {
    marginTop: 4,
    fontSize: 14,
    color: COLORS.charcoal,
    opacity: 0.7,
  },
  buttons: {
    marginTop: 22,
    gap: 12,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 2,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.ashGrey,
  },
  dividerText: {
    marginHorizontal: 12,
    fontSize: 13,
    color: COLORS.charcoal,
    opacity: 0.6,
  },
  footer: {
    marginTop: 'auto',
    textAlign: 'center',
    fontSize: 14,
    color: COLORS.charcoal,
  },
  link: {
    color: COLORS.vermilion,
    fontWeight: '700',
  },
});
