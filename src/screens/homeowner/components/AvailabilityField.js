import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../../constants/colors';
import OptionChips from '../../../components/OptionChips';

// "Available from" field: tap it to open a calendar.
// Two modes: a start date "onwards", or a fixed date range (first – last day).
// value = { mode: 'onwards' | 'range', start: 'YYYY-MM-DD', end?: 'YYYY-MM-DD' }

const MODES = { onwards: 'From a date onwards', range: 'Date range' };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SHORT = MONTHS.map((m) => m.slice(0, 3));
const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

const pad = (n) => String(n).padStart(2, '0');
const toKey = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
const parts = (key) => key.split('-').map(Number); // [y, m(1-12), d]
export const todayKey = () => {
  const t = new Date();
  return toKey(t.getFullYear(), t.getMonth(), t.getDate());
};

const pretty = (key, withYear = true) => {
  const [y, m, d] = parts(key);
  return `${d} ${SHORT[m - 1]}${withYear ? ` ${y}` : ''}`;
};

// Text shown on the field and saved on the listing
export function formatAvailability(v) {
  if (!v?.start) return 'Choose dates';
  if (v.mode === 'range' && v.end) {
    const sameYear = parts(v.start)[0] === parts(v.end)[0];
    return `${pretty(v.start, !sameYear)} – ${pretty(v.end)}`;
  }
  return v.start === todayKey() ? 'Available now' : `From ${pretty(v.start)}`;
}

export default function AvailabilityField({ label, value, onChange, error }) {
  const [open, setOpen] = useState(false);

  return (
    <View>
      {label && <Text style={styles.label}>{label}</Text>}
      <Pressable
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.field, error && styles.fieldError, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${formatAvailability(value)}. Tap to change`}
      >
        <Ionicons name="calendar-outline" size={20} color={COLORS.charcoal} style={styles.fieldIcon} />
        <View style={styles.flex}>
          <Text style={styles.fieldText}>{formatAvailability(value)}</Text>
          <Text style={styles.fieldHint}>{MODES[value.mode]}</Text>
        </View>
        <Ionicons name="chevron-down" size={18} color={COLORS.charcoal} style={styles.faint} />
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {open && (
        <CalendarSheet
          initial={value}
          onCancel={() => setOpen(false)}
          onDone={(v) => {
            onChange(v);
            setOpen(false);
          }}
        />
      )}
    </View>
  );
}

function CalendarSheet({ initial, onCancel, onDone }) {
  const today = todayKey();
  const [mode, setMode] = useState(initial.mode);
  const [start, setStart] = useState(initial.start);
  const [end, setEnd] = useState(initial.mode === 'range' ? initial.end : null);
  const [y0, m0] = parts(initial.start ?? today);
  const [view, setView] = useState({ y: y0, m: m0 - 1 }); // month on screen (m: 0-11)

  const [ty, tm] = parts(today);
  const atFirstMonth = view.y === ty && view.m === tm - 1;

  const shiftMonth = (delta) =>
    setView(({ y, m }) => {
      const n = new Date(y, m + delta, 1);
      return { y: n.getFullYear(), m: n.getMonth() };
    });

  const switchMode = (label) => {
    const next = label === MODES.range ? 'range' : 'onwards';
    setMode(next);
    if (next === 'range') setEnd(null);
  };

  const pick = (key) => {
    if (mode === 'onwards') return setStart(key);
    // Range: first tap = first day, second tap = last day
    if (!start || end || key < start) {
      setStart(key);
      setEnd(null);
    } else {
      setEnd(key);
    }
  };

  // Days of the month, padded so the 1st lands on the right weekday (Mon first)
  const first = new Date(view.y, view.m, 1);
  const lead = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);

  const ready = mode === 'onwards' ? !!start : !!(start && end);
  const summary =
    mode === 'onwards'
      ? start
        ? start === today
          ? 'Available from today onwards'
          : `Available from ${pretty(start)} onwards`
        : 'Tap the first day it is free'
      : !start
        ? 'Tap the first day it is free'
        : !end
          ? `From ${pretty(start)} · now tap the last day`
          : `Available ${pretty(start)} – ${pretty(end)}`;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onCancel}>
      <Pressable style={styles.backdrop} onPress={onCancel}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.handle} />
          <Text style={styles.title}>When is the room available?</Text>

          <OptionChips options={[MODES.onwards, MODES.range]} value={MODES[mode]} onChange={switchMode} />

          {/* Month navigation */}
          <View style={styles.monthRow}>
            <Pressable
              onPress={() => shiftMonth(-1)}
              disabled={atFirstMonth}
              style={[styles.navBtn, atFirstMonth && styles.disabled]}
              accessibilityLabel="Previous month"
            >
              <Ionicons name="chevron-back" size={22} color={COLORS.charcoal} />
            </Pressable>
            <Text style={styles.month}>
              {MONTHS[view.m]} {view.y}
            </Text>
            <Pressable onPress={() => shiftMonth(1)} style={styles.navBtn} accessibilityLabel="Next month">
              <Ionicons name="chevron-forward" size={22} color={COLORS.charcoal} />
            </Pressable>
          </View>

          <View style={styles.week}>
            {WEEKDAYS.map((w) => (
              <Text key={w} style={styles.weekday}>
                {w}
              </Text>
            ))}
          </View>

          <View style={styles.grid}>
            {cells.map((d, i) => {
              if (!d) return <View key={`e${i}`} style={styles.cell} />;
              const key = toKey(view.y, view.m, d);
              const past = key < today;
              const isStart = key === start;
              const isEnd = mode === 'range' && key === end;
              const between = mode === 'range' && start && end && key > start && key < end;
              // In "onwards" mode, days after the start are lightly marked as "still free"
              const after = mode === 'onwards' && start && key > start;
              const selected = isStart || isEnd;
              return (
                <View
                  key={key}
                  style={[
                    styles.cell,
                    (between || (mode === 'range' && end && isStart && end !== start)) && styles.band,
                    between && styles.bandMiddle,
                    mode === 'range' && end && isStart && end !== start && styles.bandStart,
                    isEnd && start !== end && styles.band,
                    isEnd && start !== end && styles.bandEnd,
                  ]}
                >
                  <Pressable
                    onPress={() => pick(key)}
                    disabled={past}
                    style={[
                      styles.day,
                      key === today && !selected && styles.today,
                      after && styles.after,
                      selected && styles.daySelected,
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected, disabled: past }}
                    accessibilityLabel={`${d} ${MONTHS[view.m]}${past ? ', unavailable' : ''}`}
                  >
                    <Text style={[styles.dayText, past && styles.pastText, selected && styles.daySelectedText]}>
                      {d}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>

          <View style={styles.summary}>
            <Ionicons name="information-circle-outline" size={18} color={COLORS.deepBurgundy} />
            <Text style={styles.summaryText}>{summary}</Text>
          </View>

          <View style={styles.buttons}>
            <Pressable onPress={onCancel} style={({ pressed }) => [styles.btn, styles.cancel, pressed && styles.pressed]}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={() => onDone({ mode, start, end: mode === 'range' ? end : undefined })}
              disabled={!ready}
              style={({ pressed }) => [styles.btn, styles.done, !ready && styles.disabled, pressed && styles.pressed]}
            >
              <Text style={styles.doneText}>Done</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const CELL = 44;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  faint: { opacity: 0.5 },
  disabled: { opacity: 0.35 },

  label: { marginBottom: 6, fontSize: 14, fontWeight: '600', color: COLORS.charcoal },
  field: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.ashGrey,
    backgroundColor: COLORS.offWhite,
  },
  fieldError: { borderColor: COLORS.vermilion },
  fieldIcon: { marginRight: 10, opacity: 0.7 },
  fieldText: { fontSize: 15, fontWeight: '600', color: COLORS.charcoal },
  fieldHint: { fontSize: 12, color: COLORS.charcoal, opacity: 0.6, marginTop: 1 },
  error: { marginTop: 4, fontSize: 12, color: COLORS.vermilion },

  backdrop: { flex: 1, backgroundColor: 'rgba(41, 41, 41, 0.5)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.offWhite,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 28,
    gap: 14,
  },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.ashGrey },
  title: { fontSize: 18, fontWeight: '700', color: COLORS.charcoal },

  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  navBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: COLORS.ashGrey,
    alignItems: 'center',
    justifyContent: 'center',
  },
  month: { fontSize: 16, fontWeight: '700', color: COLORS.charcoal },

  week: { flexDirection: 'row' },
  weekday: { flex: 1, textAlign: 'center', fontSize: 12, fontWeight: '600', color: COLORS.charcoal, opacity: 0.6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, height: CELL, alignItems: 'center', justifyContent: 'center', marginVertical: 1 },

  // Soft Cyan band behind the selected range
  band: { backgroundColor: COLORS.softCyan },
  bandMiddle: {},
  bandStart: { borderTopLeftRadius: CELL / 2, borderBottomLeftRadius: CELL / 2 },
  bandEnd: { borderTopRightRadius: CELL / 2, borderBottomRightRadius: CELL / 2 },

  day: { width: CELL, height: CELL, borderRadius: CELL / 2, alignItems: 'center', justifyContent: 'center' },
  today: { borderWidth: 1.5, borderColor: COLORS.deepBurgundy },
  after: { backgroundColor: 'rgba(169, 220, 224, 0.35)' },
  daySelected: { backgroundColor: COLORS.deepBurgundy },
  dayText: { fontSize: 15, color: COLORS.charcoal, fontWeight: '500' },
  pastText: { opacity: 0.3 },
  daySelectedText: { color: COLORS.offWhite, fontWeight: '700' },

  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(169, 220, 224, 0.25)',
  },
  summaryText: { flex: 1, fontSize: 14, color: COLORS.charcoal },

  buttons: { flexDirection: 'row', gap: 12 },
  btn: { flex: 1, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  cancel: { borderWidth: 1.5, borderColor: COLORS.ashGrey },
  cancelText: { fontSize: 16, fontWeight: '600', color: COLORS.charcoal },
  done: { backgroundColor: COLORS.deepBurgundy },
  doneText: { fontSize: 16, fontWeight: '600', color: COLORS.offWhite },
});
