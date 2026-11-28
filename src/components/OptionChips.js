import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../constants/colors';
import ErrorText from './ErrorText';

// Single-choice group of pill buttons (behaves like radio buttons).
//
// HCI notes
//  - Options are shown, not typed (recognition rather than recall, constraints).
//  - Selected = Soft Cyan fill + burgundy border + ✓ icon + bold text,
//    so selection is visible without relying on colour.
//  - Each chip is at least 44 pt tall (Fitts' law).
//  - Screen readers hear "radio button, selected, 2 of 3".
export default function OptionChips({ label, options, value, onChange, error }) {
  return (
    <View>
      {label && (
        <Text style={styles.label} accessibilityRole="header">
          {label}
        </Text>
      )}
      <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel={label}>
        {options.map((opt) => {
          const selected = opt === value;
          return (
            <Pressable
              key={opt}
              onPress={() => onChange(opt)}
              accessibilityRole="radio"
              accessibilityLabel={opt}
              accessibilityState={{ selected, checked: selected }}
              style={({ pressed }) => [
                styles.chip,
                selected && styles.chipSelected,
                pressed && styles.pressed,
              ]}
            >
              {selected && (
                <Ionicons name="checkmark" size={18} color={COLORS.deepBurgundy} style={styles.check} />
              )}
              <Text style={[styles.text, selected && styles.textSelected]}>{opt}</Text>
            </Pressable>
          );
        })}
      </View>
      <ErrorText>{error}</ErrorText>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: 8,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.charcoal,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: COLORS.ashGrey,
    backgroundColor: COLORS.white,
  },
  chipSelected: {
    backgroundColor: COLORS.softCyan,
    borderColor: COLORS.deepBurgundy,
  },
  pressed: {
    opacity: 0.75,
  },
  check: {
    marginRight: 6,
  },
  text: {
    fontSize: 15,
    color: COLORS.charcoal,
  },
  textSelected: {
    fontWeight: '700',
  },
});
