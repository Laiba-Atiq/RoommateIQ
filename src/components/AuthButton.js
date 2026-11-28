import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import COLORS from '../constants/colors';
import useReduceMotion from '../hooks/useReduceMotion';
import { DoorIcon, LockIcon } from './ButtonAnimations';

// Full-width rounded button used across the auth flow.
// variant="primary" -> filled Deep Burgundy (the main action on a screen)
// variant="outline" -> Off White with a burgundy border (secondary action)
//
// HCI notes
//  - 54 pt tall, full width: big target close to the thumb (Fitts' law).
//  - Icon + label, never icon alone (universal design: simple & intuitive).
//  - Feedback on several channels the moment you touch it (Norman: feedback;
//    universal design: perceptible information / multi-modal):
//      visual: springs down to 96 %, colour deepens, shadow flattens ("pushed in"),
//              and the icon nudges forward;
//      touch:  a light haptic tap on phones;
//      hover:  on web, lifts slightly and tints so it reads as clickable (affordance).
//  - The primary button sits raised with a soft shadow: it looks pressable.
//  - loading=true shows a spinner + "Please wait" and blocks double taps
//    (visibility of system status, error prevention).
//  - animatedIcon="door" | "lock": the tap starts the door opening / lock opening
//    (0.42 s) and the next screen starts sliding in at 70 % of it, so the
//    animation finishes during the screen change instead of making people
//    wait (Nielsen: a response under ~0.4 s still feels immediate). A firmer
//    haptic marks the "click". Taps during the animation are ignored (no double
//    navigation). See ButtonAnimations.js.
//  - Reduce motion on: colour change only, no movement, onPress runs at once.

const STORY_MS = 420; // door / lock animation length
const GO_AT = 0.7; // start the screen change at this point of the animation

// Plain icons nudge forward a little while pressed.
const nudge = (v) => ({
  transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, 4] }) }],
});

export default function AuthButton({
  title,
  icon,
  animatedIcon,
  variant = 'outline',
  onPress,
  loading = false,
  disabled = false,
  accessibilityHint,
}) {
  const reduceMotion = useReduceMotion();
  const press = useRef(new Animated.Value(0)).current; // 0 = up, 1 = pressed
  const story = useRef(new Animated.Value(0)).current; // door / key animation
  const playing = useRef(false);
  const [pressed, setPressed] = useState(false);
  const [hovered, setHovered] = useState(false);

  const primary = variant === 'primary';
  const inactive = disabled || loading;
  const fg = primary ? COLORS.white : COLORS.deepBurgundy;

  const animateTo = (toValue) => {
    if (reduceMotion) {
      press.setValue(toValue);
      return;
    }
    Animated.spring(press, {
      toValue,
      speed: 40,
      bounciness: toValue ? 0 : 10,
      useNativeDriver: true,
    }).start();
  };

  const onPressIn = () => {
    setPressed(true);
    animateTo(1);
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };
  const onPressOut = () => {
    setPressed(false);
    animateTo(0);
  };

  // With an animated icon: play the door / key story first, then continue.
  const handlePress = () => {
    if (!animatedIcon || reduceMotion) {
      onPress?.();
      return;
    }
    if (playing.current) return;
    playing.current = true;
    Animated.timing(story, {
      toValue: 1,
      duration: STORY_MS,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start(() => {
      // Close the door / re-lock once the next screen has covered this one
      setTimeout(() => {
        story.setValue(0);
        playing.current = false;
      }, 600);
    });
    setTimeout(() => {
      if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      onPress?.();
    }, STORY_MS * GO_AT);
  };

  const scale = press.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.96],
  });
  const lift = hovered && !pressed && !reduceMotion ? -2 : 0;
  const iconStyle = reduceMotion ? null : nudge(press);

  return (
    <Animated.View
      style={[
        styles.wrap,
        primary && !pressed && !inactive && styles.raised,
        { transform: [{ scale }, { translateY: lift }] },
      ]}
    >
      <Pressable
        onPress={handlePress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onHoverIn={() => setHovered(true)}
        onHoverOut={() => setHovered(false)}
        disabled={inactive}
        android_ripple={{
          color: primary ? 'rgba(255,255,255,0.15)' : 'rgba(89,28,48,0.12)',
        }}
        accessibilityRole="button"
        accessibilityLabel={loading ? `${title}, please wait` : title}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled: inactive, busy: loading }}
        style={[
          styles.button,
          primary ? styles.primary : styles.outline,
          (pressed || hovered) && !inactive && (primary ? styles.primaryActive : styles.outlineActive),
          disabled && styles.disabled,
          Platform.OS === 'web' && { cursor: inactive ? 'default' : 'pointer' },
        ]}
      >
        <View style={styles.content}>
          {loading ? (
            <>
              <ActivityIndicator color={fg} style={styles.icon} />
              <Text style={[styles.text, { color: fg }]}>Please wait…</Text>
            </>
          ) : (
            <>
              {animatedIcon === 'door' && (
                <View style={styles.icon}>
                  <DoorIcon progress={story} color={fg} background={COLORS.offWhite} />
                </View>
              )}
              {animatedIcon === 'lock' && (
                <View style={styles.icon}>
                  <LockIcon progress={story} color={fg} />
                </View>
              )}
              {icon && !animatedIcon && (
                <Animated.View style={[styles.icon, iconStyle]}>
                  <MaterialCommunityIcons name={icon} size={22} color={fg} />
                </Animated.View>
              )}
              <Text style={[styles.text, { color: fg }]}>{title}</Text>
            </>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: 14,
  },
  button: {
    minHeight: 54,
    borderRadius: 14,
    justifyContent: 'center',
    paddingHorizontal: 20,
    overflow: 'hidden',
  },
  outline: {
    backgroundColor: COLORS.offWhite,
    borderWidth: 1.5,
    borderColor: COLORS.deepBurgundy,
  },
  outlineActive: {
    backgroundColor: COLORS.burgundyTint,
    borderWidth: 2,
  },
  primary: {
    backgroundColor: COLORS.deepBurgundy,
  },
  primaryActive: {
    backgroundColor: COLORS.burgundyPressed,
  },
  raised: {
    shadowColor: COLORS.deepBurgundy,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  disabled: {
    opacity: 0.5,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: 10,
  },
  text: {
    fontSize: 16,
    fontWeight: '700',
  },
});
