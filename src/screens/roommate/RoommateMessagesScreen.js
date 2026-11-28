import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import COLORS from '../../constants/colors';
import { CONVERSATIONS } from './data/mock';
import { TabHeader } from './components/Cards';

// Messages: conversations only (notifications live behind the bell on Home).
// Unread = bold name + a count badge (not colour alone). The chat screen is next.
export default function RoommateMessagesScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <TabHeader title="Messages" />
      <FlatList
        data={CONVERSATIONS}
        keyExtractor={(c) => c.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        ListEmptyComponent={<Text style={styles.empty}>No conversations yet. Message someone from Search.</Text>}
        renderItem={({ item: c }) => (
          <View style={styles.row} accessible accessibilityLabel={`${c.name}. ${c.last}. ${c.time}.${c.unread ? ` ${c.unread} unread.` : ''}`}>
            <View style={styles.avatar}>
              <Text style={styles.initials}>{c.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</Text>
            </View>
            <View style={styles.text}>
              <Text style={[styles.name, c.unread > 0 && styles.bold]}>{c.name}</Text>
              <Text style={[styles.last, c.unread > 0 && styles.bold]} numberOfLines={1}>{c.last}</Text>
            </View>
            <View style={styles.meta}>
              <Text style={styles.time}>{c.time}</Text>
              {c.unread > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{c.unread}</Text>
                </View>
              )}
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  list: { paddingHorizontal: 24, paddingBottom: 130 },
  sep: { height: 1, backgroundColor: COLORS.ashGrey },
  row: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  avatar: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  initials: { fontSize: 17, fontWeight: '700', color: COLORS.deepBurgundy },
  text: { flex: 1 },
  name: { fontSize: 16, color: COLORS.charcoal },
  last: { marginTop: 2, fontSize: 14, color: COLORS.muted },
  bold: { fontWeight: '700', color: COLORS.charcoal },
  meta: { alignItems: 'flex-end', gap: 6 },
  time: { fontSize: 13, color: COLORS.muted },
  badge: { minWidth: 20, height: 20, paddingHorizontal: 5, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.deepBurgundy },
  badgeText: { fontSize: 12, fontWeight: '700', color: COLORS.white },
  empty: { fontSize: 15, color: COLORS.muted, textAlign: 'center', marginTop: 32 },
});
