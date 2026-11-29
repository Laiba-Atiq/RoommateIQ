import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../constants/colors';
import DropSegment from './DropSegment';

// Filters, used by both sides (roommate Search, homeowner Rooms).
//
// A bottom sheet with no big bordered box: plain sections, a searchable field
// with scrolling suggestions, compact segmented switches and small chips, and
// one clear "Apply filters" button at the bottom that also says how many
// results you'll get.
//
// HCI notes
//  - Changes are a draft until you press Apply (user control); Reset clears them,
//    the X or tapping outside closes without changing anything.
//  - The Apply button previews the result count (feedback before committing).
//  - Recognition over recall: suggestions are shown, not typed from memory.
//  - Every control is at least 44 pt tall to tap (Fitts' law), even the small
//    chips (hit slop); selection is fill + ✓ + bold, never colour alone.
//  - Screen readers: segmented options and chips are radio buttons with a
//    selected state; the sheet is a modal with a "Filters" heading.

export function FilterSheet({ visible, onClose, onReset, onApply, applyLabel = 'Apply filters', resultText, children }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.wrap}>
        <Pressable style={styles.scrim} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close filters" />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]} accessibilityViewIsModal>
          <View style={styles.grabber} />
          <View style={styles.head}>
            <Pressable onPress={onClose} hitSlop={8} accessibilityRole="button" accessibilityLabel="Close filters" style={styles.iconBtn}>
              <Ionicons name="close" size={24} color={COLORS.charcoal} />
            </Pressable>
            <Text style={styles.title} accessibilityRole="header">Filters</Text>
            <Pressable onPress={onReset} hitSlop={8} accessibilityRole="button" accessibilityLabel="Reset all filters" style={styles.resetBtn}>
              <Text style={styles.reset}>Reset</Text>
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
          <View style={styles.footer}>
            <Pressable
              onPress={onApply}
              accessibilityRole="button"
              accessibilityLabel={resultText ? `${applyLabel}, ${resultText}` : applyLabel}
              style={({ pressed }) => [styles.apply, pressed && styles.applyPressed]}
            >
              <Text style={styles.applyText}>{applyLabel}</Text>
              {resultText ? <Text style={styles.applySub}>{resultText}</Text> : null}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// A titled group inside the sheet (no border, just space)
export function FilterSection({ label, children }) {
  return (
    <View style={styles.section}>
      <Text style={styles.label} accessibilityRole="header">{label}</Text>
      {children}
    </View>
  );
}

// Segmented choice (e.g. Room type: Any | Private | Shared). Same burgundy pill and
// "water drop" transition as the switch at the top of Search and Rooms (consistency).
export function Segmented({ label, options, value, onChange }) {
  return <DropSegment options={options} value={value} onChange={onChange} role="radio" label={label} />;
}

// Small single-choice chips (wrap onto lines, or scroll sideways with `scroll`)
export function ChipSelect({ label, options, value, onChange, scroll = false }) {
  const chips = options.map((opt) => {
    const on = opt === value;
    return (
      <Pressable
        key={opt}
        onPress={() => onChange(on && opt !== 'Any' ? 'Any' : opt)}
        hitSlop={{ top: 4, bottom: 4 }}
        accessibilityRole="radio"
        accessibilityLabel={opt}
        accessibilityState={{ selected: on, checked: on }}
        style={({ pressed }) => [styles.chip, on && styles.chipOn, pressed && styles.chipPressed]}
      >
        {on && <Ionicons name="checkmark" size={14} color={COLORS.white} />}
        <Text style={[styles.chipText, on && styles.chipTextOn]}>{opt}</Text>
      </Pressable>
    );
  });
  return scroll ? (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow} keyboardShouldPersistTaps="handled" accessibilityRole="radiogroup" accessibilityLabel={label}>
      {chips}
    </ScrollView>
  ) : (
    <View style={[styles.chipRow, styles.wrapRow]} accessibilityRole="radiogroup" accessibilityLabel={label}>{chips}</View>
  );
}

// Search field with scrolling suggestion chips under it (location, university...)
export function SearchSuggest({ label, value, onChange, suggestions = [], placeholder, icon = 'search-outline' }) {
  const [focused, setFocused] = useState(false);
  const q = value.trim().toLowerCase();
  const shown = (q ? suggestions.filter((s) => s.toLowerCase().includes(q)) : suggestions).slice(0, 12);
  const picked = suggestions.find((s) => s.toLowerCase() === q);
  return (
    <View style={styles.suggestWrap}>
      <View style={[styles.field, focused && styles.fieldOn]}>
        <Ionicons name={icon} size={18} color={COLORS.muted} />
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={COLORS.muted}
          accessibilityLabel={label}
          autoCapitalize="words"
          autoCorrect={false}
          returnKeyType="search"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.input}
        />
        {value ? (
          <Pressable onPress={() => onChange('')} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Clear ${label}`}>
            <Ionicons name="close-circle" size={18} color={COLORS.muted} />
          </Pressable>
        ) : null}
      </View>
      {shown.length > 0 && (
        <ChipSelect label={`${label} suggestions`} options={shown} value={picked ?? ''} onChange={(v) => onChange(v === 'Any' || v === picked ? '' : v)} scroll />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'flex-end' },
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: COLORS.scrim },
  sheet: { maxHeight: '88%', backgroundColor: COLORS.offWhite, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: COLORS.ashGrey, marginTop: 8 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingTop: 4 },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '700', color: COLORS.charcoal },
  resetBtn: { minWidth: 44, height: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  reset: { fontSize: 15, fontWeight: '600', color: COLORS.deepBurgundy, textDecorationLine: 'underline' },
  body: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 20, gap: 22 },
  section: { gap: 10 },
  label: { fontSize: 15, fontWeight: '700', color: COLORS.charcoal },
  footer: { paddingHorizontal: 24, paddingTop: 12, borderTopWidth: 1, borderTopColor: COLORS.ashGrey },
  apply: { minHeight: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.deepBurgundy, paddingVertical: 6 },
  applyPressed: { backgroundColor: COLORS.burgundyPressed },
  applyText: { fontSize: 16, fontWeight: '700', color: COLORS.white },
  applySub: { fontSize: 12, color: COLORS.white, opacity: 0.9, marginTop: 1 },


  chipRow: { flexDirection: 'row', gap: 8, paddingVertical: 2 },
  wrapRow: { flexWrap: 'wrap' },
  chip: { minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 14, borderRadius: 18, borderWidth: 1, borderColor: COLORS.ashGrey, backgroundColor: COLORS.white },
  chipOn: { backgroundColor: COLORS.deepBurgundy, borderColor: COLORS.deepBurgundy },
  chipPressed: { opacity: 0.75 },
  chipText: { fontSize: 14, color: COLORS.charcoal },
  chipTextOn: { fontWeight: '700', color: COLORS.white },

  suggestWrap: { gap: 10 },
  field: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1, borderColor: COLORS.ashGrey, backgroundColor: COLORS.white },
  fieldOn: { borderColor: COLORS.deepBurgundy },
  input: { flex: 1, fontSize: 15, color: COLORS.charcoal, paddingVertical: 10 },
});
