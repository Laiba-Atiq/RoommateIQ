import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../constants/colors';
import ScreenHeader from './ScreenHeader';
import { showSnackbar } from '../utils/feedback';

// The Notifications page, the same for room seekers and homeowners (consistency).
//
// items: [{ id, icon, title?, text, time, unread, onPress }]
//  - "Mark all as read" shows only while something is unread, and says so afterwards with
//    an Undo (feedback, user control and freedom).
//  - Unread = bold text AND a red dot AND the word "unread" for screen readers, never colour
//    alone. Read ones are plain. Red is only used for this notification dot.
export default function NotificationList({ items, onBack, onMarkAll, onUndoMarkAll }) {
  const unread = items.filter((n) => n.unread).length;
  const markAll = () => {
    const before = items;
    onMarkAll();
    showSnackbar('All marked as read', { actionLabel: 'Undo', onAction: () => onUndoMarkAll?.(before) });
  };
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader
          title="Notifications"
          subtitle={unread ? `${unread} unread` : 'You are all caught up'}
          onBack={onBack}
        />
        {unread > 0 && (
          <Pressable
            onPress={markAll}
            accessibilityRole="button"
            accessibilityLabel="Mark all notifications as read"
            style={({ pressed }) => [styles.markAll, pressed && styles.pressed]}
          >
            <Ionicons name="checkmark-done" size={18} color={COLORS.deepBurgundy} />
            <Text style={styles.markAllText}>Mark all as read</Text>
          </Pressable>
        )}
        <View style={styles.card}>
          {items.map((n, i) => (
            <Pressable
              key={n.id}
              onPress={n.onPress}
              accessibilityRole="button"
              accessibilityLabel={`${n.unread ? 'Unread. ' : ''}${n.title ? `${n.title}. ` : ''}${n.text}. ${n.time}`}
              style={({ pressed }) => [styles.row, i > 0 && styles.divider, pressed && styles.pressed]}
            >
              <View style={styles.tile}>
                <Ionicons name={n.icon} size={20} color={COLORS.deepBurgundy} />
              </View>
              <View style={styles.flex}>
                <Text style={[styles.title, n.unread && styles.bold]}>{n.title ?? n.text}</Text>
                {n.title ? <Text style={styles.text}>{n.text}</Text> : null}
                <Text style={styles.time}>{n.time}</Text>
              </View>
              {n.unread && <View style={styles.dot} />}
              <Ionicons name="chevron-forward" size={18} color={COLORS.muted} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { padding: 24, paddingBottom: 60 },
  flex: { flex: 1 },
  pressed: { backgroundColor: COLORS.burgundyTint },
  markAll: { alignSelf: 'flex-start', minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, marginBottom: 14, borderRadius: 22, borderWidth: 1.5, borderColor: COLORS.deepBurgundy },
  markAllText: { fontSize: 15, fontWeight: '700', color: COLORS.deepBurgundy },
  card: { borderRadius: 18, backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.ashGrey, overflow: 'hidden' },
  row: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14 },
  divider: { borderTopWidth: 1, borderTopColor: COLORS.ashGrey },
  tile: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  title: { fontSize: 15, lineHeight: 21, color: COLORS.charcoal },
  bold: { fontWeight: '700' },
  text: { marginTop: 2, fontSize: 14, lineHeight: 20, color: COLORS.muted },
  time: { marginTop: 3, fontSize: 13, color: COLORS.muted },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.vermilion },
});
