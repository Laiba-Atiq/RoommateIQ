import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../constants/colors';
import ScreenHeader from '../../components/ScreenHeader';
import { useHomeownerStore } from './HomeownerStore';
import goTo from './goTo';
import FuseButton from './components/FuseButton';
import { EmptyState, GuestRow, PriorityPill, SectionHeader, cardStyle } from './components/HomeParts';
import { CategoryIcon, RequestStatus } from './components/MaintenanceParts';
import { STATUS_STEPS, guestById, guestRating } from './data/mockData';

const STEP_TEXT = {
  Open: 'Reported by tenant',
  'In progress': 'Work started',
  Resolved: 'Fixed and closed',
};

const DONE_MESSAGE = {
  'In progress': 'Marked as in progress',
  Resolved: 'Marked as resolved',
  Open: 'Request reopened',
};

// One maintenance request: what's wrong, who reported it, where, its progress,
// and the next step. Every status change is a Fuse button: it happens at once
// and the button turns into Undo while its fuse burns (about 4 seconds).
export default function MaintenanceDetailScreen({ navigation, route }) {
  const { requestById, roomById, setRequestStatus, restoreRequest } = useHomeownerStore();
  const request = requestById(route.params?.requestId);
  // While Undo is on offer: the request as it was, and the status you picked.
  // The buttons keep showing the old step so the one you pressed stays put.
  const [pending, setPending] = useState(null); // { saved, status }

  if (!request) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.content}>
          <ScreenHeader title="Request" onBack={() => navigation.goBack()} />
          <EmptyState icon="construct-outline" title="This request could not be found" />
        </View>
      </SafeAreaView>
    );
  }

  const guest = guestById(request.guestId);
  const room = roomById(request.roomId);
  const firstName = guest?.name.split(' ')[0] ?? 'tenant';
  const currentStep = STATUS_STEPS.indexOf(request.status);

  const from = pending ? pending.saved.status : request.status;
  // one Fuse button per status change; hidden while a different one is burning
  const statusButton = (status, icon, title, primary) =>
    (!pending || pending.status === status) && (
      <FuseButton
        key={status}
        label={title}
        icon={icon}
        doneLabel={DONE_MESSAGE[status]}
        size="lg"
        background={primary ? COLORS.deepBurgundy : COLORS.offWhite}
        borderColor={primary ? COLORS.deepBurgundy : COLORS.ashGrey}
        color={primary ? COLORS.offWhite : COLORS.deepBurgundy}
        onCommit={() => {
          setPending({ saved: request, status });
          setRequestStatus(request.id, status);
        }}
        onUndo={() => pending && restoreRequest(pending.saved)}
        onPhaseChange={(p) => p === 'idle' && setPending(null)}
      />
    );

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title={request.title} onBack={() => navigation.goBack()} />

        {/* Summary */}
        <View style={styles.summary}>
          <CategoryIcon
            category={request.category}
            high={request.priority === 'High' && request.status !== 'Resolved'}
            size={48}
          />
          <View style={styles.flex}>
            <Text style={styles.category}>{request.category}</Text>
            <View style={styles.badges}>
              <PriorityPill priority={request.priority} style={styles.noMargin} />
              <RequestStatus status={request.status} />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeader title="What's wrong" />
          <Text style={styles.body}>{request.description}</Text>
        </View>

        {/* Where and who */}
        <View style={styles.section}>
          <SectionHeader title="Details" />
          <View style={styles.card}>
            <Pressable
              onPress={() => room && goTo(navigation, 'RoomDetail', { roomId: room.id })}
              disabled={!room}
              style={({ pressed }) => [styles.detailRow, styles.divider, pressed && styles.pressed]}
            >
              <Ionicons name="bed-outline" size={20} color={COLORS.deepBurgundy} />
              <View style={styles.flex}>
                <Text style={styles.detailLabel}>Room</Text>
                <Text style={styles.detailValue}>{room ? room.name : 'Listing removed'}</Text>
              </View>
              {room && <Ionicons name="chevron-forward" size={18} color={COLORS.charcoal} style={styles.chevron} />}
            </Pressable>
            <View style={[styles.detailRow, styles.divider]}>
              <Ionicons name="calendar-outline" size={20} color={COLORS.deepBurgundy} />
              <View style={styles.flex}>
                <Text style={styles.detailLabel}>Reported</Text>
                <Text style={styles.detailValue}>{request.history.Open}</Text>
              </View>
            </View>
            {guest && (
              <GuestRow
                guest={guest}
                rating={guestRating(guest)}
                subtitle="Reported this request"
                last
                onPress={() => goTo(navigation, 'GuestProfile', { guestId: guest.id })}
              />
            )}
          </View>
        </View>

        {/* Progress timeline */}
        <View style={styles.section}>
          <SectionHeader title="Progress" />
          <View style={[styles.card, styles.timeline]}>
            {STATUS_STEPS.map((step, i) => {
              const done = i <= currentStep;
              const isLast = i === STATUS_STEPS.length - 1;
              return (
                <View key={step} style={styles.step}>
                  <View style={styles.stepRail}>
                    <View style={[styles.dot, done && styles.dotDone]}>
                      {done && <Ionicons name="checkmark" size={14} color={COLORS.offWhite} />}
                    </View>
                    {!isLast && <View style={[styles.line, i < currentStep && styles.lineDone]} />}
                  </View>
                  <View style={[styles.flex, !isLast && styles.stepBody]}>
                    <Text style={[styles.stepTitle, !done && styles.faded]}>{step}</Text>
                    <Text style={styles.stepText}>
                      {done ? `${STEP_TEXT[step]} · ${request.history[step]}` : 'Not yet'}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Next step */}
        <View style={styles.actions}>
          {from === 'Open' && statusButton('In progress', 'hammer-outline', 'Start work', true)}
          {from !== 'Resolved' && statusButton('Resolved', 'checkmark-done', 'Mark as resolved', from === 'In progress')}
          {from === 'Resolved' && statusButton('Open', 'refresh', 'Reopen request', false)}
          <ActionButton
            icon="chatbubbles-outline"
            title={`Message ${firstName}`}
            onPress={() => goTo(navigation, 'Chat', { guestId: request.guestId, roomId: request.roomId })}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ActionButton({ icon, title, primary, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.button, primary ? styles.buttonPrimary : styles.buttonOutline, pressed && styles.pressed]}
      accessibilityRole="button"
    >
      <Ionicons name={icon} size={20} color={primary ? COLORS.offWhite : COLORS.deepBurgundy} />
      <Text style={[styles.buttonText, primary && styles.buttonTextPrimary]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { padding: 20, paddingBottom: 90 },
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  faded: { opacity: 0.5 },
  noMargin: { marginLeft: 0 },
  divider: { borderBottomWidth: 1, borderBottomColor: COLORS.ashGrey },
  chevron: { marginLeft: 6, opacity: 0.5 },

  summary: { flexDirection: 'row', alignItems: 'center' },
  category: { fontSize: 14, fontWeight: '600', color: COLORS.charcoal, opacity: 0.75 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },

  section: { marginTop: 26 },
  body: { fontSize: 15, lineHeight: 22, color: COLORS.charcoal },
  card: { ...cardStyle, overflow: 'hidden' },

  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14, minHeight: 60 },
  detailLabel: { fontSize: 12, color: COLORS.charcoal, opacity: 0.7 },
  detailValue: { fontSize: 15, fontWeight: '600', color: COLORS.charcoal, marginTop: 2 },

  timeline: { padding: 16 },
  step: { flexDirection: 'row', gap: 12 },
  stepRail: { alignItems: 'center', width: 24 },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.ashGrey,
    backgroundColor: COLORS.offWhite,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: { backgroundColor: COLORS.deepBurgundy, borderColor: COLORS.deepBurgundy },
  line: { flex: 1, width: 2, backgroundColor: COLORS.ashGrey, marginVertical: 2 },
  lineDone: { backgroundColor: COLORS.deepBurgundy },
  stepBody: { paddingBottom: 18 },
  stepTitle: { fontSize: 15, fontWeight: '700', color: COLORS.charcoal },
  stepText: { fontSize: 13, color: COLORS.charcoal, opacity: 0.7, marginTop: 2 },

  actions: { marginTop: 28, gap: 12 },
  button: {
    height: 52,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonPrimary: { backgroundColor: COLORS.deepBurgundy },
  buttonOutline: { borderWidth: 1.5, borderColor: COLORS.ashGrey },
  buttonText: { fontSize: 16, fontWeight: '600', color: COLORS.deepBurgundy },
  buttonTextPrimary: { color: COLORS.offWhite },
});
