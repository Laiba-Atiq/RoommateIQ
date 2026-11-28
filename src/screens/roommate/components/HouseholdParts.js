import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../../constants/colors';

// Shared pieces of the three Household tools (Expenses, Chores, Maintenance).
//
// HCI notes
//  - Same frame on all three: back button + title, a summary card, a list, and one
//    clear "Add" button (consistency, minimalist design).
//  - Forms stay hidden until you press Add (progressive disclosure) and open in place,
//    so you never lose your place (user control).
//  - Status is words + icon, never colour alone. Buttons are at least 44 pt tall.

export function ToolScreen({ navigation, title, children, footer }) {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Go back" style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
          <Ionicons name="arrow-back" size={22} color={COLORS.charcoal} />
        </Pressable>
        <Text style={styles.title} accessibilityRole="header">{title}</Text>
      </View>
      {children}
      {footer}
    </SafeAreaView>
  );
}

export function AddButton({ label, open, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ expanded: open }}
      style={({ pressed }) => [styles.add, pressed && styles.addPressed]}
    >
      <Ionicons name={open ? 'close' : 'add'} size={22} color={COLORS.white} />
      <Text style={styles.addText}>{open ? 'Cancel' : label}</Text>
    </Pressable>
  );
}

export function SummaryCard({ children }) {
  return <View style={styles.summary}>{children}</View>;
}

export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Pill({ icon, text }) {
  return (
    <View style={styles.pill}>
      <Ionicons name={icon} size={14} color={COLORS.charcoal} />
      <Text style={styles.pillText}>{text}</Text>
    </View>
  );
}

export function SmallButton({ title, onPress, label, tone = 'outline' }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label ?? title}
      style={({ pressed }) => [styles.small, tone === 'solid' && styles.smallSolid, pressed && styles.pressed]}
    >
      <Text style={[styles.smallText, tone === 'solid' && styles.smallTextSolid]}>{title}</Text>
    </Pressable>
  );
}

export const toolStyles = StyleSheet.create({
  content: { paddingHorizontal: 24, paddingBottom: 40, gap: 14 },
  heading: { fontSize: 18, fontWeight: '700', color: COLORS.charcoal, marginTop: 6 },
  rowTitle: { fontSize: 16, fontWeight: '700', color: COLORS.charcoal },
  sub: { marginTop: 2, fontSize: 14, color: COLORS.muted },
  form: { gap: 16 },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 8 },
  back: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  pressed: { backgroundColor: COLORS.burgundyTint },
  title: { fontSize: 26, fontWeight: '700', color: COLORS.charcoal },
  add: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 26, backgroundColor: COLORS.deepBurgundy },
  addPressed: { backgroundColor: COLORS.burgundyPressed },
  addText: { fontSize: 16, fontWeight: '700', color: COLORS.white },
  summary: { padding: 18, borderRadius: 20, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.ashGrey },
  card: { padding: 14, borderRadius: 18, backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.ashGrey },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingVertical: 3, paddingHorizontal: 9, borderRadius: 12, backgroundColor: COLORS.softCyan },
  pillText: { fontSize: 13, fontWeight: '700', color: COLORS.charcoal },
  small: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 22, borderWidth: 1.5, borderColor: COLORS.deepBurgundy },
  smallSolid: { backgroundColor: COLORS.deepBurgundy },
  smallText: { fontSize: 15, fontWeight: '700', color: COLORS.deepBurgundy },
  smallTextSolid: { color: COLORS.white },
});
