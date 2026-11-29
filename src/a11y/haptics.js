import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { getA11y } from './settings';

// Haptic feedback for the whole app. Every button already gives a light tap
// (see adapt.js); these are for results, so they feel different:
//   success  something worked (message sent, booking made, command understood)
//   warning  something will happen unless you act (delete with Undo)
//   error    it didn't work (voice command not understood)
// Off when the user turns haptics off, and on web (no vibration motor).
const on = () => Platform.OS !== 'web' && getA11y().haptics;
const run = (fn) => {
  if (on()) fn()?.catch?.(() => {});
};

const haptic = {
  tap: () => run(() => Haptics.selectionAsync()),
  light: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  medium: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
  heavy: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)),
  success: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  warning: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
  error: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
};

export default haptic;
