import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import LottieView from 'lottie-react-native';
import COLORS from '../constants/colors';
import useReduceMotion from '../hooks/useReduceMotion';
import { useA11y } from '../a11y/settings';
import { mapColor } from '../a11y/palettes';

const HOUSE = require('../../assets/animations/profile-home.json');
const HOUSE_LAYERS = ['home/home-icon Outlines', 'home top/home-icon Outlines'];
const SHOW_MS = 1500;
const FADE_MS = 220;

// Opening your profile from the tab bar shows a short loading moment: the page
// is blurred behind the bouncing house, with a progress bar that fills over
// 1.5 s so you can see it's on its way (visibility of system status).
// Only the Account tab button starts it (see requestProfileLoading below);
// getting to Account any other way doesn't.
//  - Bar: Deep Burgundy on an Ash Grey track, clear on the white page.
//  - Screen readers hear "Loading your profile" and the bar's progress.
//  - Reduce motion: the house stays still, the bar still fills.

let pendingAt = 0;
const listeners = new Set();

// Called by the Account tab button (tabPress) when you come from another tab.
export function requestProfileLoading() {
  pendingAt = Date.now();
  listeners.forEach((fn) => fn());
}

function takeRequest() {
  // the Account screen may mount just after the press (tabs load lazily)
  const fresh = pendingAt && Date.now() - pendingAt < 800;
  pendingAt = 0;
  return fresh;
}

export function ProfileLoadingOverlay() {
  const reduce = useReduceMotion();
  const { colorMode } = useA11y();
  const [visible, setVisible] = useState(false);
  const [run, setRun] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const check = () => {
      if (takeRequest()) setRun((n) => n + 1);
    };
    check();
    listeners.add(check);
    return () => listeners.delete(check);
  }, []);

  useEffect(() => {
    if (!run) return undefined;
    setVisible(true);
    progress.setValue(0);
    fade.setValue(1);
    const anim = Animated.sequence([
      Animated.timing(progress, { toValue: 1, duration: SHOW_MS, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
      Animated.timing(fade, { toValue: 0, duration: FADE_MS, useNativeDriver: false }),
    ]);
    anim.start(({ finished }) => finished && setVisible(false));
    return () => anim.stop();
  }, [run]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!visible) return null;
  const width = progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.wrap, { opacity: fade }]} accessibilityViewIsModal>
      <BlurView intensity={30} tint="light" style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, styles.wash]} />
      <View style={styles.center} accessible accessibilityRole="progressbar" accessibilityLabel="Loading your profile" accessibilityLiveRegion="polite">
        <LottieView
          source={HOUSE}
          autoPlay={!reduce}
          loop
          style={styles.house}
          // the house is drawn in brand burgundy inside the file: follow the colour-vision mode
          colorFilters={colorMode === 'none' ? undefined : HOUSE_LAYERS.map((keypath) => ({ keypath, color: mapColor(colorMode, COLORS.deepBurgundy) }))}
        />
        <View style={styles.track}>
          <Animated.View style={[styles.fill, { width }]} />
        </View>
        <Text style={styles.label}>Loading your profile…</Text>
      </View>
    </Animated.View>
  );
}

// Wraps an Account screen so the overlay can sit on top of it.
export function withProfileLoading(Screen) {
  function WithProfileLoading(props) {
    return (
      <View style={styles.flex}>
        <Screen {...props} />
        <ProfileLoadingOverlay />
      </View>
    );
  }
  return WithProfileLoading;
}

// Tab.Screen listeners for the Account tab: only a press on its button counts.
export const profileTabListeners = ({ navigation }) => ({
  tabPress: () => {
    if (!navigation.isFocused()) requestProfileLoading();
  },
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { zIndex: 50, alignItems: 'center', justifyContent: 'center' },
  wash: { backgroundColor: 'rgba(250,250,250,0.45)' },
  center: { alignItems: 'center', marginBottom: 90 }, // sit above the floating tab bar
  house: { width: 150, height: 150 },
  track: { width: 180, height: 6, borderRadius: 3, backgroundColor: COLORS.ashGrey, overflow: 'hidden', marginTop: 4 },
  fill: { height: '100%', borderRadius: 3, backgroundColor: COLORS.deepBurgundy },
  label: { marginTop: 12, fontSize: 14, fontWeight: '600', color: COLORS.charcoal },
});
