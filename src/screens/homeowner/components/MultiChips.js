import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../../constants/colors';

// Multi-select pill buttons (e.g. amenities). Selected ones show a tick
// as well as the Soft Cyan colour, so selection isn't shown by colour alone.
export default function MultiChips({ label, options, values, onChange }) {
  const toggle = (opt) =>
    onChange(values.includes(opt) ? values.filter((v) => v !== opt) : [...values, opt]);

  return (
    <View>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={styles.row}>
        {options.map((opt) => {
          const on = values.includes(opt);
          return (
            <Pressable
              key={opt}
              onPress={() => toggle(opt)}
              style={[styles.chip, on && styles.chipOn]}
              accessibilityRole="checkbox"
              accessibilityLabel={opt}
              accessibilityState={{ checked: on }}
            >
              {on && <Ionicons name="checkmark" size={14} color={COLORS.charcoal} />}
              <Text style={[styles.text, on && styles.textOn]}>{opt}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { marginBottom: 8, fontSize: 14, fontWeight: '600', color: COLORS.charcoal },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    minHeight: 44, // Fitts' law: easy to tap
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: COLORS.ashGrey,
  },
  chipOn: { backgroundColor: COLORS.softCyan, borderColor: COLORS.softCyan },
  text: { fontSize: 14, color: COLORS.charcoal },
  textOn: { fontWeight: '700' },
});
