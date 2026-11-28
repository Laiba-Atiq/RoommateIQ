import { Pressable, StyleSheet, Text } from 'react-native';
import COLORS from '../constants/colors';

// Tappable text link.
//  - Burgundy + underline: looks clickable without relying on colour (affordance).
//  - Red is reserved for errors, so links are never red (colour conventions).
//  - Minimum 44 pt tall touch area (Fitts' law / Apple HIG 44 × 44).
export default function TextLink({ title, onPress, accessibilityHint, style, textStyle }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      hitSlop={{ top: 6, bottom: 6, left: 8, right: 8 }}
      style={({ pressed }) => [styles.hit, pressed && styles.pressed, style]}
    >
      <Text style={[styles.text, textStyle]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hit: {
    minHeight: 44,
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  text: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.deepBurgundy,
    textDecorationLine: 'underline',
  },
});
