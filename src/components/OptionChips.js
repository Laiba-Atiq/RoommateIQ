import { Pressable, StyleSheet, Text, View } from 'react-native';
import COLORS from '../constants/colors';

// Single-choice row of pill buttons. The selected one uses Soft Cyan
// (the palette's "selected state" colour).
export default function OptionChips({ label, options, value, onChange, error }) {
  return (
    <View>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={styles.row}>
        {options.map((opt) => {
          const selected = opt === value;
          return (
            <Pressable
              key={opt}
              onPress={() => onChange(opt)}
              style={[styles.chip, selected && styles.chipSelected]}
            >
              <Text style={[styles.text, selected && styles.textSelected]}>{opt}</Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: 8,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.charcoal,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: COLORS.ashGrey,
    backgroundColor: COLORS.offWhite,
  },
  chipSelected: {
    backgroundColor: COLORS.softCyan,
    borderColor: COLORS.softCyan,
  },
  text: {
    fontSize: 14,
    color: COLORS.charcoal,
  },
  textSelected: {
    fontWeight: '700',
  },
  error: {
    marginTop: 4,
    fontSize: 12,
    color: COLORS.vermilion,
  },
});
