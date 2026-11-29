import { StyleSheet, Text, View } from 'react-native';
import COLORS from '../../../constants/colors';
import { useHomeownerStore } from '../HomeownerStore';
import goTo from '../goTo';
import { AttentionRow } from './HomeParts';
import { CATEGORY_ICONS, PRIORITY_ORDER } from '../data/mockData';

// "Needs your attention": the few things an owner should act on now, most urgent first:
// urgent maintenance, rooms waiting on verification, unanswered inquiries.
// Lives at the top of the Maintenance tab. Renders nothing when everything is done.
export default function NeedsAttention({ navigation }) {
  const { rooms, roomById, requests, conversations } = useHomeownerStore();

  const urgent = requests
    .filter((r) => r.status !== 'Resolved' && r.priority !== 'Low')
    .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])
    .slice(0, 2)
    .map((r) => ({
      id: r.id,
      icon: CATEGORY_ICONS[r.category],
      title: r.title,
      detail: `${roomById(r.roomId)?.name ?? 'Removed listing'} · ${r.status === 'Open' ? `reported ${r.history.Open.toLowerCase()}` : 'in progress'}`,
      priority: r.priority,
      target: { screen: 'MaintenanceDetail', params: { requestId: r.id } },
    }));

  const newInquiries = conversations.filter((c) => c.kind === 'inquiry' && c.unread > 0);
  const inquiryRow = newInquiries.length
    ? {
        id: 'inquiries',
        icon: 'chatbubble-ellipses-outline',
        title: `${newInquiries.length} new room inquir${newInquiries.length > 1 ? 'ies' : 'y'}`,
        detail: `${[...new Set(newInquiries.map((c) => roomById(c.roomId)?.name).filter(Boolean))].join(', ')} · reply to keep them interested`,
        target: { screen: 'Messages', params: { filter: 'Inquiries' } },
      }
    : null;

  const toVerify = rooms.filter((r) => ['Not submitted', 'Needs changes'].includes(r.verification?.status));
  const verifyRow = toVerify.length
    ? {
        id: 'verify',
        icon: 'shield-outline',
        title: toVerify[0].verification.status === 'Needs changes' ? 'Verification needs changes' : `${toVerify.length} room${toVerify.length > 1 ? 's' : ''} not listed yet`,
        detail: `${toVerify.map((r) => r.name).join(', ')} · hidden until verified`,
        target: { screen: 'RoomVerification', params: { roomId: toVerify[0].id } },
      }
    : null;

  const items = [urgent[0], verifyRow, inquiryRow, ...urgent.slice(1)].filter(Boolean);
  if (!items.length) return null;

  return (
    <View>
      <Text style={styles.title} accessibilityRole="header">Needs your attention</Text>
      <View style={styles.box}>
        {items.map((item, i) => (
          <View key={item.id} style={i > 0 && styles.divider}>
            <AttentionRow item={item} onPress={() => goTo(navigation, item.target.screen, item.target.params)} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 20, fontWeight: '700', color: COLORS.charcoal },
  box: { marginTop: 12, borderRadius: 18, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.ashGrey, overflow: 'hidden' },
  divider: { borderTopWidth: 1, borderTopColor: COLORS.ashGrey },
});
