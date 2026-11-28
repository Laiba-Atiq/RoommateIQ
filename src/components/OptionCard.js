import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../constants/colors';

// Large single-choice row (label + optional sub-line), used for the category and
// quiz answers. Selected = Ash Grey fill + burgundy border + ✓ (never colour
// alone). 64 pt tall: easy to hit with a thumb (Fitts' law).
export default function OptionCard({ label, sub, icon, selected, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={sub ? `${label}. ${sub}` : label}
      accessibilityState={{ selected, checked: selected }}
      style={({ pressed }) => [styles.card, selected && styles.selected, pressed && styles.pressed]}
    >
      {icon && <Ionicons name={icon} size={24} color={COLORS.deepBurgundy} style={styles.icon} />}
      <View style={styles.text}>
        <Text style={[styles.label, selected && styles.bold]}>{label}</Text>
        {!!sub && <Text style={styles.sub}>{sub}</Text>}
      </View>
      {selected ? (
        <Ionicons name="checkmark-circle" size={24} color={COLORS.deepBurgundy} />
      ) : (
        <View style={styles.ring} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: COLORS.ashGrey,
    backgroundColor: COLORS.white,
  },
  selected: { backgroundColor: COLORS.ashGrey, borderColor: COLORS.deepBurgundy },
  pressed: { opacity: 0.8 },
  icon: { width: 28 },
  text: { flex: 1 },
  label: { fontSize: 16, color: COLORS.charcoal },
  bold: { fontWeight: '700' },
  sub: { marginTop: 2, fontSize: 13, lineHeight: 18, color: COLORS.muted },
  ring: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: COLORS.ashGrey },
});
