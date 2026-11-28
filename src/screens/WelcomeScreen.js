import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import COLORS from '../constants/colors';
import AuthButton from '../components/AuthButton';
import useReduceMotion from '../hooks/useReduceMotion';
import BlurText from '../components/BlurText';

// Landing screen: choose Log in or Create account.
// Top half: "Cozy Homecoming" GIF on Deep Burgundy (assets/animations/cozy-homecoming.gif).
// Bottom half: Off White sheet with exactly two choices.
//
// HCI notes
//  - Two clear choices, no duplicates (aesthetic & minimalist design).
//    Door = Log in (come back home), Lock = Create account (unlock your new place).
//    The same symbols appear in each screen's header (consistency).
//  - Primary action is filled and sits lowest, nearest the thumb (Fitts' law).
//  - A 1.2 s fallback reveals the art and title even if the GIF can't load,
//    so the name never goes missing (visibility).
//  - With "Reduce motion" on, the GIF shows a still frame (universal design).
//  - The GIF fades and gently grows in once it has loaded, then the name
//    follows, so nothing pops onto the screen (aesthetic integrity, Mandel).
//  - Privacy reassurance up front for first-time renters (project doc: trust & safety).
//  - The white panel can be dragged down to enjoy the picture: the GIF grows
//    and the name fades so only the art shows. A "Swipe up to log in" tab stays
//    visible so the way back is never hidden (user control & freedom,
//    Mandel: direct manipulation, "knowing what you can do").
//  - The grab handle is also a button, so the same thing works with a tap or a
//    screen reader, not only a drag (universal design: flexibility in use).

const HANDLE_HEIGHT = 48; // grab-handle row; this much of the panel stays visible when tucked away
const MAX_GROW = 1.3; // how much bigger the GIF gets with the panel down

export default function WelcomeScreen({ navigation }) {
  const reduceMotion = useReduceMotion();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const sheet = useRef(new Animated.Value(0)).current; // entrance
  const collapse = useRef(new Animated.Value(0)).current; // 0 = panel up, 1 = panel tucked away
  const travel = useRef(new Animated.Value(0)).current; // px the panel moves when tucked away
  const travelPx = useRef(0);
  const collapseNow = useRef(0);
  const dragStart = useRef(0);
  const [collapsed, setCollapsed] = useState(false);

  // GIF is 82 % of the padded width (max 340); grow it as far as the screen allows
  const gifWidth = Math.min((width - 48) * 0.82, 340);
  const grow = Math.min(MAX_GROW, (width - 24) / gifWidth);

  useEffect(() => {
    const id = collapse.addListener(({ value }) => (collapseNow.current = value));
    return () => collapse.removeListener(id);
  }, [collapse]);

  const settle = (toValue) => {
    const next = toValue === 1;
    if (next !== collapsed && Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
    setCollapsed(next);
    if (reduceMotion) {
      collapse.setValue(toValue);
      return;
    }
    Animated.spring(collapse, {
      toValue,
      speed: 14,
      bounciness: 4,
      useNativeDriver: false,
    }).start();
  };

  // Drag the panel: vertical moves only, so taps on the buttons still work.
  const pan = useMemo(
    () =>
      PanResponder.create({
        // Capture phase: take over from the handle/buttons once the finger clearly
        // moves vertically (a tap barely moves, so taps still reach the buttons).
        onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dy) > 6 && Math.abs(g.dy) > Math.abs(g.dx),
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          collapse.stopAnimation();
          dragStart.current = collapseNow.current;
        },
        onPanResponderMove: (_, g) => {
          const t = travelPx.current || 1;
          collapse.setValue(Math.min(1, Math.max(0, dragStart.current + g.dy / t)));
        },
        onPanResponderRelease: (_, g) => {
          if (g.vy > 0.5) settle(1);
          else if (g.vy < -0.5) settle(0);
          else settle(collapseNow.current > 0.5 ? 1 : 0);
        },
        onPanResponderTerminate: () => settle(collapseNow.current > 0.5 ? 1 : 0),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [collapsed, reduceMotion],
  );

  const onSheetLayout = (e) => {
    const t = Math.max(0, e.nativeEvent.layout.height - HANDLE_HEIGHT - insets.bottom);
    travelPx.current = t;
    travel.setValue(t);
  };

  // Panel slides down by `travel`; the art moves down by half of that (to stay
  // centred in the bigger space) plus a little for the hidden name.
  const sheetDrop = Animated.multiply(collapse, travel);
  const artDrop = Animated.add(
    Animated.multiply(sheetDrop, 0.5),
    collapse.interpolate({ inputRange: [0, 1], outputRange: [0, 30] }),
  );
  const artGrow = collapse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, grow],
  });
  const brandHide = collapse.interpolate({
    inputRange: [0, 0.6],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });
  const hintShow = collapse.interpolate({
    inputRange: [0.4, 1],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });
  const art = useRef(new Animated.Value(0)).current; // GIF fade/zoom
  const brand = useRef(new Animated.Value(0)).current; // name + tagline
  const revealed = useRef(false);
  const [taglineOn, setTaglineOn] = useState(false);

  // Runs when the GIF has loaded (or after a fallback delay, so the screen
  // never stays empty if loading is slow or fails).
  const reveal = () => {
    if (revealed.current) return;
    revealed.current = true;
    setTimeout(() => setTaglineOn(true), reduceMotion ? 250 : 900); // with the name
    const ease = Easing.out(Easing.cubic);
    Animated.sequence([
      Animated.timing(art, {
        toValue: 1,
        duration: reduceMotion ? 250 : 900,
        easing: ease,
        useNativeDriver: true,
      }),
      Animated.timing(brand, {
        toValue: 1,
        duration: reduceMotion ? 150 : 450,
        easing: ease,
        useNativeDriver: true,
      }),
    ]).start();
  };

  useEffect(() => {
    const fallback = setTimeout(reveal, 1200);
    return () => clearTimeout(fallback);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      sheet.setValue(1);
      return;
    }
    Animated.timing(sheet, {
      toValue: 1,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [sheet, reduceMotion]);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Upper half: animation + brand */}
      <SafeAreaView edges={['top']} style={styles.top}>
        <Animated.View style={[styles.topGroup, { transform: [{ translateY: artDrop }] }]}>
          <Animated.View style={{ transform: [{ scale: artGrow }] }}>
            <Animated.View
              style={[
                styles.animation,
                { width: gifWidth },
                {
                  opacity: art,
                  transform: [
                    {
                      scale: art.interpolate({
                        inputRange: [0, 1],
                        outputRange: [reduceMotion ? 1 : 0.92, 1],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Image
                source={require('../../assets/animations/cozy-homecoming.gif')}
                style={styles.fill}
                contentFit="contain"
                autoplay={!reduceMotion}
                onLoad={reveal}
                accessible
                accessibilityLabel="Illustration: two housemates relaxing outside their cosy home"
              />
            </Animated.View>
          </Animated.View>
          <Animated.View style={{ opacity: brandHide }}>
            <Animated.View
              style={{
                alignItems: 'center',
                opacity: brand,
                transform: [
                  {
                    translateY: brand.interpolate({
                      inputRange: [0, 1],
                      outputRange: [reduceMotion ? 0 : 8, 0],
                    }),
                  },
                ],
              }}
            >
              <Text style={styles.appName} accessibilityRole="header">
                RoommateIQ
              </Text>
              {/* words drop in and come into focus once the name appears */}
              <BlurText text="Find a home. Find your people." play={taglineOn} distance={24} style={styles.tagline} />
            </Animated.View>
          </Animated.View>
        </Animated.View>
      </SafeAreaView>

      {/* Lower half: the two choices */}
      <Animated.View
        {...pan.panHandlers}
        onLayout={onSheetLayout}
        style={[
          styles.sheet,
          {
            opacity: sheet,
            transform: [
              {
                translateY: Animated.add(
                  sheet.interpolate({
                    inputRange: [0, 1],
                    outputRange: [40, 0],
                  }),
                  sheetDrop,
                ),
              },
            ],
          },
        ]}
      >
        {/* Grab handle: drag it, or tap it, to tuck the panel away / bring it back */}
        <Pressable
          onPress={() => settle(collapsed ? 0 : 1)}
          accessibilityRole="button"
          accessibilityLabel={collapsed ? 'Show log in options' : 'Hide options and enlarge the picture'}
          accessibilityHint="You can also drag the white panel up or down"
          style={[styles.handle, Platform.OS === 'web' && { cursor: 'grab' }]}
        >
          <View style={styles.grabber} />
          <Animated.View
            style={[styles.hint, { opacity: hintShow }]}
            importantForAccessibility="no-hide-descendants"
          >
            <Ionicons name="chevron-up" size={18} color={COLORS.deepBurgundy} />
            <Text style={styles.hintText}>Swipe up to log in</Text>
          </Animated.View>
        </Pressable>

        <SafeAreaView
          edges={['bottom']}
          style={styles.sheetInner}
          accessibilityElementsHidden={collapsed}
          importantForAccessibility={collapsed ? 'no-hide-descendants' : 'auto'}
        >
          <Text style={styles.heading}>Welcome home</Text>

          <View style={styles.buttons}>
            <AuthButton
              title="Log in"
              animatedIcon="door"
              onPress={() => navigation.navigate('EmailLogin')}
              accessibilityHint="For people who already have an account"
            />
            <AuthButton
              title="Create account"
              animatedIcon="lock"
              variant="primary"
              onPress={() => navigation.navigate('SignUp')}
              accessibilityHint="Takes about 2 minutes, in 3 short steps"
            />
          </View>

          <View style={styles.privacy}>
            <Ionicons name="shield-checkmark-outline" size={18} color={COLORS.muted} />
            <Text style={styles.privacyText}>
              Your details stay private until you share them.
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
  topGroup: {
    alignItems: 'center',
  },
  animation: {
    // GIF is 439 × 390; width is set from the screen size in the component
    aspectRatio: 439 / 390,
    // Rounded so the GIF's ground strip reads as a deliberate card edge
    borderRadius: 24,
    overflow: 'hidden',
  },
  fill: {
    width: '100%',
    height: '100%',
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
    // Dragging the panel with a mouse shouldn't select its text (web only)
    ...(Platform.OS === 'web' ? { userSelect: 'none' } : null),
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  handle: {
    height: HANDLE_HEIGHT,
    alignItems: 'center',
    paddingTop: 10,
  },
  grabber: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.disabled,
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  hintText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.deepBurgundy,
  },
  sheetInner: {
    paddingHorizontal: 24,
    paddingTop: 4,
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
