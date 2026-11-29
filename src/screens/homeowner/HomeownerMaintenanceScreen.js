import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import COLORS from '../../constants/colors';
import OptionChips from '../../components/OptionChips';
import { useHomeownerStore } from './HomeownerStore';
import goTo from './goTo';
import HomeownerHeader from './components/HomeownerHeader';
import { EmptyState } from './components/HomeParts';
import { RequestCard } from './components/MaintenanceParts';
import NeedsAttention from './components/NeedsAttention';
import { PRIORITY_ORDER } from './data/mockData';

const FILTERS = ['Active', 'Resolved', 'All'];

const EMPTY = {
  Active: { title: 'No active requests', text: 'Everything is fixed. New requests from tenants will show up here.' },
  Resolved: { title: 'Nothing resolved yet', text: 'Requests you mark as resolved will be kept here.' },
  All: { title: 'No requests yet', text: 'When a tenant reports a problem it will show up here.' },
};

// Maintenance tab: what needs your attention first, then the requests tenants have reported,
// most urgent first.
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
            <NeedsAttention navigation={navigation} />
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
  content: { paddingHorizontal: 20, paddingBottom: 100 }, // room for the floating tab bar
  top: { gap: 16, marginBottom: 16 },
  sep: { height: 12 },
});
