import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../constants/colors';
import OptionChips from '../../components/OptionChips';
import { useHomeownerStore } from './HomeownerStore';
import goTo from './goTo';
import HomeownerHeader from './components/HomeownerHeader';
import { EmptyState } from './components/HomeParts';
import { RequestCard } from './components/MaintenanceParts';
import { PRIORITY_ORDER } from './data/mockData';

const FILTERS = ['Active', 'Resolved', 'All'];

const EMPTY = {
  Active: { title: 'No active requests', text: 'Everything is fixed. New requests from tenants will show up here.' },
  Resolved: { title: 'Nothing resolved yet', text: 'Requests you mark as resolved will be kept here.' },
  All: { title: 'No requests yet', text: 'When a tenant reports a problem it will show up here.' },
};

// Maintenance tab: requests tenants have reported, most urgent first.
export default function HomeownerMaintenanceScreen({ navigation }) {
  const { requests, activeRequestsCount, roomById } = useHomeownerStore();
  const [filter, setFilter] = useState('Active');

  const active = requests.filter((r) => r.status !== 'Resolved');
  const resolved = requests.filter((r) => r.status === 'Resolved');
  const counts = { Active: active.length, Resolved: resolved.length, All: requests.length };

  // Most urgent first; within the same priority, untouched (Open) before In progress
  const sorted = [...active].sort(
    (a, b) =>
      PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] ||
      (a.status === 'Open' ? 0 : 1) - (b.status === 'Open' ? 0 : 1)
  );
  const shown = filter === 'Active' ? sorted : filter === 'Resolved' ? resolved : [...sorted, ...resolved];

  const urgent = sorted.filter((r) => r.priority === 'High' && r.status === 'Open');

  // Chip labels show the count, e.g. "Active (3)"
  const label = (f) => `${f} (${counts[f]})`;
  const open = (id) => goTo(navigation, 'MaintenanceDetail', { requestId: id });
  const roomName = (id) => roomById(id)?.name ?? 'Removed listing';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <HomeownerHeader
        title="Maintenance"
        subtitle={activeRequestsCount ? `${activeRequestsCount} active request${activeRequestsCount > 1 ? 's' : ''}` : 'All caught up'}
      />

      <FlatList
        data={shown}
        keyExtractor={(r) => r.id}
        contentContainerStyle={styles.content}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        ListHeaderComponent={
          <View style={styles.top}>
            {urgent.length > 0 && (
              <Pressable
                onPress={() => open(urgent[0].id)}
                style={({ pressed }) => [styles.urgent, pressed && styles.pressed]}
                accessibilityRole="button"
              >
                <Ionicons name="alert-circle" size={22} color={COLORS.vermilion} />
                <View style={styles.flex}>
                  <Text style={styles.urgentTitle}>
                    {urgent.length === 1
                      ? '1 high-priority request needs you'
                      : `${urgent.length} high-priority requests need you`}
                  </Text>
                  <Text style={styles.urgentText} numberOfLines={1}>
                    {urgent[0].title} · {roomName(urgent[0].roomId)}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={COLORS.vermilion} />
              </Pressable>
            )}
            <OptionChips
              options={FILTERS.map(label)}
              value={label(filter)}
              onChange={(l) => setFilter(l.split(' (')[0])}
            />
          </View>
        }
        renderItem={({ item }) => (
          <RequestCard request={item} roomName={roomName(item.roomId)} onPress={() => open(item.id)} />
        )}
        ListEmptyComponent={
          <EmptyState icon="construct-outline" title={EMPTY[filter].title} text={EMPTY[filter].text} />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  content: { paddingHorizontal: 20, paddingBottom: 130 }, // room for the floating tab bar
  top: { gap: 16, marginBottom: 16 },
  sep: { height: 12 },
  urgent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(228, 71, 40, 0.45)',
    backgroundColor: 'rgba(228, 71, 40, 0.08)',
  },
  urgentTitle: { fontSize: 15, fontWeight: '700', color: COLORS.charcoal },
  urgentText: { fontSize: 13, color: COLORS.charcoal, opacity: 0.75, marginTop: 2 },
});
