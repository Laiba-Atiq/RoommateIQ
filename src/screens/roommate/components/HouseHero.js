import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import LottieView from 'lottie-react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../../constants/colors';
import useReduceMotion from '../../../hooks/useReduceMotion';
import { useA11y } from '../../../a11y/settings';
import { mapColor } from '../../../a11y/palettes';

// Home hero: a house that builds itself piece by piece (Lottie), plays once and
// then stays as the finished house. Tapping it opens room discovery.
// Every colour in assets/animations/house-build.json is recoloured to the app
// palette (burgundy walls, charcoal roofs, ash grey house, soft cyan windows), so
// the illustration sits with the rest of the UI. The bushes are a muted dark green
// (#4F7F5A): decorative only, and far from the success green so they don't read
// as a status signal.
//
// HCI notes
//  - Plays once and stops, so nothing keeps moving while people read the page.
//  - One big tap target (Fitts' law) with press-down feedback and a light haptic tap.
//  - The hint under it says what a tap does (discoverability).
//  - Screen readers: announced as a button that opens room discovery.
//  - Reduce motion: shows the finished house straight away, no build animation.
//  - Colour-vision modes recolour the burgundy walls like everywhere else.

const HOUSE = require('../../../../assets/animations/house-build.json');
const HOUSE_LAYERS = ['Garage building', 'Porch'];
const RATIO = 400 / 650; // animation is 650 x 400

export default function HouseHero({ onEnter, width = 340, hint = true, a11yHint = 'Opens rooms and roommates' }) {
  const size = { width, height: Math.round(width * RATIO) };
  const reduce = useReduceMotion();
  const { colorMode } = useA11y();

  const enter = () => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onEnter?.();
  };

  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={enter}
        accessibilityRole="button"
        accessibilityLabel="House illustration"
        accessibilityHint={a11yHint}
        style={({ pressed }) => [size, pressed && styles.pressed]}
      >
        <LottieView
          key={reduce ? 'still' : 'build'}
          source={HOUSE}
          autoPlay={!reduce}
          loop={false}
          speed={0.45}
          progress={reduce ? 1 : undefined}
          style={size}
          pointerEvents="none"
          colorFilters={colorMode === 'none' ? undefined : HOUSE_LAYERS.map((keypath) => ({ keypath, color: mapColor(colorMode, COLORS.deepBurgundy) }))}
        />
      </Pressable>

      {hint && (
      <View style={styles.hint} pointerEvents="none">
        <Ionicons name="hand-left-outline" size={16} color={COLORS.muted} />
        <Text style={styles.hintText}>Tap the house to explore rooms and roommates</Text>
      </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  pressed: { transform: [{ scale: 0.98 }] },
  hint: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  hintText: { fontSize: 13, color: COLORS.muted },
});
