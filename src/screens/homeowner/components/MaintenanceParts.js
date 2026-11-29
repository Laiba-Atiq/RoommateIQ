import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../../constants/colors';
import { CATEGORY_ICONS, STATUS_STEPS, guestById } from '../data/mockData';
import { PriorityPill, cardStyle } from './HomeParts';

// Status label. Rule: priority pills are FILLED, status labels are OUTLINED,
// so the two never get confused. Each status also has its own icon and word.
const STATUS = {
  Open: { icon: 'ellipse-outline', border: COLORS.deepBurgundy, fg: COLORS.deepBurgundy },
  'In progress': { icon: 'time-outline', border: COLORS.charcoal, fg: COLORS.charcoal },
  Resolved: { icon: 'checkmark-done', border: COLORS.ashGrey, fg: 'rgba(41, 41, 41, 0.7)' },
};

export function RequestStatus({ status }) {
  const s = STATUS[status] ?? STATUS.Open;
  return (
    <View
      style={[styles.status, { borderColor: s.border }]}
      accessibilityLabel={`Status: ${status}`}
    >
      <Ionicons name={s.icon} size={12} color={s.fg} />
      <Text style={[styles.statusText, { color: s.fg }]}>{status}</Text>
    </View>
  );
}

export function CategoryIcon({ category, high, size = 40 }) {
  return (
    <View style={[styles.iconBox, { width: size, height: size }]}>
      <Ionicons
        name={CATEGORY_ICONS[category] ?? 'construct-outline'}
        size={size / 2}
        color={COLORS.charcoal}
      />
    </View>
  );
}

// Three-step progress bar: Open, In progress, Resolved. Done steps are filled with a tick
// and every step is named, so progress never depends on colour alone.
// With onSelect, each step is a 44 pt button: tap a step to move the request to it.
export function RequestSteps({ status, history = {}, onSelect }) {
  const current = STATUS_STEPS.indexOf(status);
  return (
    <View style={styles.steps} accessible={!onSelect} accessibilityLabel={`Progress: ${status}. Step ${current + 1} of ${STATUS_STEPS.length}`}>
      {STATUS_STEPS.map((step, i) => {
        const done = i <= current;
        return (
          <Pressable
            key={step}
            disabled={!onSelect}
            onPress={() => onSelect?.(step)}
            accessibilityRole={onSelect ? 'button' : undefined}
            accessibilityLabel={onSelect ? `Set status to ${step}${i === current ? ', current' : ''}` : undefined}
            style={[styles.stepCol, i === 0 && styles.stepFirst, i === STATUS_STEPS.length - 1 && styles.stepLast]}
          >
            <View style={styles.stepTrack}>
              <View style={[styles.stepLine, i > 0 && i <= current && styles.stepLineDone, i === 0 && styles.stepLineHidden]} />
              <View style={[styles.stepDot, done && styles.stepDotDone]}>
                {done && <Ionicons name="checkmark" size={12} color={COLORS.charcoal} />}
              </View>
              <View style={[styles.stepLine, i < current && styles.stepLineDone, i === STATUS_STEPS.length - 1 && styles.stepLineHidden]} />
            </View>
            <Text style={[styles.stepLabel, !done && styles.stepLabelOff]} numberOfLines={1}>{step}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// One request in the Maintenance list
// With onSelectStep (and no onPress) the card is a plain box whose steps can be tapped.
export function RequestCard({ request, roomName, onPress, onSelectStep }) {
  const guest = guestById(request.guestId);
  const reporter = guest?.name ?? request.reporterName;
  const resolved = request.status === 'Resolved';
  const high = request.priority === 'High' && !resolved;
  const reported = request.history.Open;

  const Root = onSelectStep ? View : Pressable;
  const rootProps = onSelectStep
    ? { style: styles.card }
    : {
        onPress,
        disabled: !onPress,
        style: ({ pressed }) => [styles.card, pressed && styles.pressed],
        accessibilityRole: 'button',
        accessibilityLabel: `${request.title}, ${request.status}. ${roomName}, reported by ${reporter}`,
      };
  return (
    <Root {...rootProps}>
      <View style={styles.top}>
        <CategoryIcon category={request.category} high={high} />
        <View style={styles.flex}>
          <Text style={[styles.title, resolved && styles.faded]} numberOfLines={2}>
            {request.title}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {roomName} · {reporter}
          </Text>
        </View>
        {onPress && <Ionicons name="chevron-forward" size={18} color={COLORS.charcoal} style={styles.chevron} />}
      </View>

      <Text style={styles.when}>{resolved ? `Resolved ${request.history.Resolved}` : `Reported ${reported}`}</Text>

      <RequestSteps status={request.status} history={request.history} onSelect={onSelectStep} />
    </Root>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  faded: { opacity: 0.7 },
  noMargin: { marginLeft: 0 },

  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1.5,
    backgroundColor: COLORS.offWhite,
  },
  statusText: { fontSize: 12, fontWeight: '700' },

  iconBox: {
    borderRadius: 12,
    backgroundColor: COLORS.softCyan,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  card: { ...cardStyle, padding: 14 },
  top: { flexDirection: 'row', alignItems: 'center' },
  title: { fontSize: 15, fontWeight: '700', color: COLORS.charcoal },
  meta: { fontSize: 13, color: COLORS.charcoal, opacity: 0.7, marginTop: 2 },
  chevron: { marginLeft: 8, opacity: 0.5 },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    gap: 8,
  },
  badges: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1, flexWrap: 'wrap' },
  when: { marginTop: 10, fontSize: 12, color: COLORS.charcoal, opacity: 0.6 },

  steps: { flexDirection: 'row', marginTop: 14 },
  stepCol: { flex: 1, alignItems: 'center', minHeight: 44, justifyContent: 'center' },
  stepFirst: {},
  stepLast: {},
  stepTrack: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch' },
  stepLine: { flex: 1, height: 2, backgroundColor: COLORS.ashGrey },
  stepLineDone: { backgroundColor: COLORS.softCyan, height: 3 },
  stepLineHidden: { backgroundColor: 'transparent' },
  stepDot: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: COLORS.ashGrey, backgroundColor: COLORS.offWhite, alignItems: 'center', justifyContent: 'center' },
  stepDotDone: { borderColor: COLORS.softCyan, backgroundColor: COLORS.softCyan },
  stepLabel: { marginTop: 4, fontSize: 12, fontWeight: '700', color: COLORS.charcoal },
  stepLabelOff: { fontWeight: '400', color: COLORS.muted },
});
