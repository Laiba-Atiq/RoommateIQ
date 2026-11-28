import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../constants/colors';
import ScreenHeader from '../../components/ScreenHeader';
import { useHomeownerStore } from './HomeownerStore';
import { MenuRow, MenuSection } from './components/AccountParts';
import { formatPKR, pastMonths, rentLedger, summary } from './data/mockData';

// Rent received this month, what's still due, and previous months.
export default function EarningsScreen({ navigation }) {
  const { roomById } = useHomeownerStore();
  const pct = Math.round((summary.rentCollected / summary.rentExpected) * 100);
  const pending = rentLedger.filter((p) => p.status === 'Pending');
  const due = pending.reduce((s, p) => s + p.amount, 0);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title="Earnings" subtitle={`${summary.month} so far`} onBack={() => navigation.goBack()} />

        <View style={styles.hero}>
          <Text style={styles.heroLabel}>Rent collected · {summary.month}</Text>
          <Text style={styles.heroValue}>{formatPKR(summary.rentCollected)}</Text>
          <Text style={styles.heroSub}>
            of {formatPKR(summary.rentExpected)} expected ({pct}%)
          </Text>
          <View style={styles.track} accessibilityLabel={`${pct} percent collected`}>
            <View style={[styles.fill, { width: `${pct}%` }]} />
          </View>
          {due > 0 && (
            <View style={styles.dueRow}>
              <Ionicons name="time-outline" size={16} color={COLORS.offWhite} />
              <Text style={styles.dueText}>
                {formatPKR(due)} still due from {pending.length} tenant{pending.length > 1 ? 's' : ''}
              </Text>
            </View>
          )}
        </View>

        <MenuSection title="This month">
          {rentLedger.map((p, i) => (
            <View key={p.id} style={[styles.payment, i < rentLedger.length - 1 && styles.divider]}>
              <View style={styles.flex}>
                <Text style={styles.tenant}>{p.tenant}</Text>
                <Text style={styles.meta}>
                  {roomById(p.roomId)?.name ?? 'Removed listing'} · {p.when}
                </Text>
              </View>
              <View style={styles.right}>
                <Text style={styles.amount}>{formatPKR(p.amount)}</Text>
                <PaymentStatus status={p.status} />
              </View>
            </View>
          ))}
        </MenuSection>

        <MenuSection title="Previous months">
          {pastMonths.map((m, i) => (
            <View key={m.month} style={[styles.payment, i < pastMonths.length - 1 && styles.divider]}>
              <Text style={[styles.tenant, styles.flex]}>{m.month}</Text>
              <Text style={styles.amount}>{formatPKR(m.amount)}</Text>
            </View>
          ))}
        </MenuSection>

        <MenuSection title="Payouts">
          <MenuRow icon="card-outline" label="Payout method" hint="Get rent straight to your account" value="Coming soon" last />
        </MenuSection>
      </ScrollView>
    </SafeAreaView>
  );
}

// Paid = filled cyan with a tick; Pending = outlined Vermilion with a clock (word + icon, not colour alone)
function PaymentStatus({ status }) {
  const paid = status === 'Paid';
  return (
    <View style={[styles.status, paid ? styles.paid : styles.pending]}>
      <Ionicons name={paid ? 'checkmark' : 'time-outline'} size={12} color={paid ? COLORS.charcoal : COLORS.vermilion} />
      <Text style={[styles.statusText, !paid && styles.pendingText]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { padding: 20, paddingBottom: 40 },
  flex: { flex: 1 },
  divider: { borderBottomWidth: 1, borderBottomColor: COLORS.ashGrey },

  hero: { backgroundColor: COLORS.deepBurgundy, borderRadius: 20, padding: 20 },
  heroLabel: { fontSize: 14, color: COLORS.offWhite, opacity: 0.85 },
  heroValue: { fontSize: 30, fontWeight: '800', color: COLORS.offWhite, marginTop: 6 },
  heroSub: { fontSize: 14, color: COLORS.offWhite, opacity: 0.85, marginTop: 2 },
  track: { height: 8, borderRadius: 4, backgroundColor: 'rgba(250, 250, 250, 0.25)', marginTop: 14, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: COLORS.softCyan, borderRadius: 4 },
  dueRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14 },
  dueText: { fontSize: 13, color: COLORS.offWhite, fontWeight: '600' },

  payment: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12, minHeight: 60 },
  tenant: { fontSize: 15, fontWeight: '600', color: COLORS.charcoal },
  meta: { fontSize: 13, color: COLORS.charcoal, opacity: 0.65, marginTop: 2 },
  right: { alignItems: 'flex-end', gap: 4 },
  amount: { fontSize: 15, fontWeight: '700', color: COLORS.deepBurgundy },

  status: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, borderWidth: 1.5 },
  paid: { backgroundColor: COLORS.softCyan, borderColor: COLORS.softCyan },
  pending: { borderColor: COLORS.vermilion, backgroundColor: COLORS.offWhite },
  statusText: { fontSize: 11, fontWeight: '700', color: COLORS.charcoal },
  pendingText: { color: COLORS.vermilion },
});
