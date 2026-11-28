import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../../constants/colors';
import { cardStyle } from './HomeParts';

// Titled group of rows, e.g. "Hosting", "Support"
export function MenuSection({ title, children, style }) {
  return (
    <View style={[styles.section, style]}>
      {title ? <Text style={styles.sectionTitle}>{title}</Text> : null}
      <View style={styles.card}>{children}</View>
    </View>
  );
}

// One row. Either opens something (chevron) or flips a setting (switch).
//   onPress     -> tappable row with chevron
//   toggle      -> { value, onChange } shows a switch; tapping the row flips it too
//   value       -> short text on the right (e.g. "English")
//   danger      -> Vermilion text for risky actions
export function MenuRow({ icon, label, hint, value, onPress, toggle, danger, last }) {
  const isToggle = !!toggle;
  const press = isToggle ? () => toggle.onChange(!toggle.value) : onPress;

  return (
    <Pressable
      onPress={press}
      disabled={!press}
      style={({ pressed }) => [styles.row, !last && styles.divider, pressed && styles.pressed]}
      accessibilityRole={isToggle ? 'switch' : 'button'}
      accessibilityState={isToggle ? { checked: toggle.value } : undefined}
      accessibilityLabel={`${label}${hint ? `. ${hint}` : ''}${value ? `. ${value}` : ''}`}
    >
      {icon && (
        <View style={[styles.iconBox, danger && styles.iconDanger]}>
          <Ionicons name={icon} size={20} color={danger ? COLORS.vermilion : COLORS.deepBurgundy} />
        </View>
      )}
      <View style={styles.flex}>
        <Text style={[styles.label, danger && styles.dangerText]}>{label}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
      {value ? <Text style={styles.value}>{value}</Text> : null}
      {isToggle ? (
        <Switch
          value={toggle.value}
          onValueChange={toggle.onChange}
          trackColor={{ false: COLORS.ashGrey, true: COLORS.softCyan }}
          thumbColor={toggle.value ? COLORS.deepBurgundy : COLORS.offWhite}
          ios_backgroundColor={COLORS.ashGrey}
          // web preview uses these names for the same colours
          activeThumbColor={COLORS.deepBurgundy}
          activeTrackColor={COLORS.softCyan}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
      ) : onPress ? (
        <Ionicons name="chevron-forward" size={18} color={COLORS.charcoal} style={styles.chevron} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  section: { marginTop: 26 },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: COLORS.deepBurgundy,
    marginBottom: 10,
  },
  card: { ...cardStyle, overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 60,
  },
  divider: { borderBottomWidth: 1, borderBottomColor: COLORS.ashGrey },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.ashGrey,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconDanger: { backgroundColor: 'rgba(228, 71, 40, 0.12)' },
  label: { fontSize: 15, fontWeight: '600', color: COLORS.charcoal },
  dangerText: { color: COLORS.vermilion },
  hint: { fontSize: 13, color: COLORS.charcoal, opacity: 0.65, marginTop: 2 },
  value: { fontSize: 14, color: COLORS.charcoal, opacity: 0.7 },
  chevron: { opacity: 0.5 },
});
