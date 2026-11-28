import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import COLORS from '../constants/colors';

// Back button + optional symbol + big title + subtitle, at the top of form screens.
//
// HCI notes
//  - Back button is 44 × 44 and labelled for screen readers: a clearly
//    marked exit (user control and freedom).
//  - `symbol` repeats the icon from the Welcome button the user tapped
//    (door = Log in, open lock = Sign up), so they know where they are (consistency,
//    "knowing where you are").
// `art` (optional) replaces the symbol tile with a custom illustration, e.g. KeyBuilder.
export default function ScreenHeader({ title, subtitle, onBack, symbol, art, backLabel = 'Go back' }) {
  return (
    <View style={styles.wrap}>
      {onBack && (
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel={backLabel}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.charcoal} />
        </Pressable>
      )}
      {art}
      {symbol && !art && (
        <View style={styles.symbol} importantForAccessibility="no-hide-descendants">
          <MaterialCommunityIcons name={symbol} size={30} color={COLORS.deepBurgundy} />
        </View>
      )}
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 24,
  },
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.ashGrey,
    marginBottom: 20,
  },
  pressed: {
    opacity: 0.7,
  },
  symbol: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.softCyan,
    marginBottom: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.charcoal,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 16,
    lineHeight: 22,
    color: COLORS.muted,
  },
});
