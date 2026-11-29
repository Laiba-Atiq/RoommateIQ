import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../constants/colors';
import TextField from './TextField';
import PersonPhoto from './PersonPhoto';
import MultiChips from '../screens/homeowner/components/MultiChips';
import { TabHeader } from '../screens/roommate/components/Cards';

// The Messages tab, the same for room seekers and homeowners (consistency).
//
// Categories: Unread narrows the list; the kind chips (e.g. Owners, Roommates or
// Tenants, Inquiries) add up. Nothing selected = every chat. A search box finds a name.
//
// It is chat, not mail: each row is just who it is, a small word tag, the last message and
// the time. No subject or room lines. Unread = bold name and message, a count badge and a
// time in red (never colour alone), on a plain white row.
//
// items: [{ id, name, tag, kind, unread, last, time, mine, onPress }]
export default function ChatList({ items, kinds, filters, onFiltersChange, query, onQueryChange }) {
  const q = query.trim().toLowerCase();
  const chosenKinds = kinds.filter((k) => filters.includes(k.label)).map((k) => k.key);
  const shown = items.filter((c) => {
    if (filters.includes('Unread') && !c.unread) return false;
    if (chosenKinds.length && !chosenKinds.includes(c.kind)) return false;
    return !q || c.name.toLowerCase().includes(q);
  });
  const unreadTotal = items.filter((c) => c.unread > 0).length;
  const labels = ['Unread', ...kinds.map((k) => k.label)];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <TabHeader title="Messages" />
      <FlatList
        data={shown}
        keyExtractor={(c) => c.id}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.top}>
            <TextField
              icon="search-outline"
              placeholder="Search by name"
              value={query}
              onChangeText={onQueryChange}
              returnKeyType="search"
              accessibilityLabel="Search messages"
            />
            <MultiChips options={labels} values={filters} onChange={onFiltersChange} />
            <View style={styles.showingRow}>
              <Text style={styles.showing}>
                {filters.length ? `${shown.length} shown` : `All chats · ${items.length}`}
                {unreadTotal ? ` · ${unreadTotal} unread` : ''}
              </Text>
              {filters.length > 0 && (
                <Pressable onPress={() => onFiltersChange([])} hitSlop={10} accessibilityRole="button" accessibilityLabel="Clear filters, show all chats" style={styles.clearBtn}>
                  <Text style={styles.clear}>Clear</Text>
                </Pressable>
              )}
            </View>
          </View>
        }
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        renderItem={({ item: c }) => {
          const unread = c.unread > 0;
          return (
            <Pressable
              onPress={c.onPress}
              accessibilityRole="button"
              accessibilityLabel={`${c.name}, ${c.tag}${unread ? `, ${c.unread} unread` : ''}. ${c.last}. ${c.time}`}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <View style={styles.avatar}>
                <Text style={styles.initials}>{c.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</Text>
                <PersonPhoto name={c.name} />
              </View>
              <View style={styles.flex}>
                <View style={styles.nameRow}>
                  <Text style={[styles.name, unread && styles.bold]} numberOfLines={1}>{c.name}</Text>
                  <View style={styles.tag}>
                    <Text style={styles.tagText}>{c.tag}</Text>
                  </View>
                </View>
                <Text style={[styles.last, unread && styles.bold]} numberOfLines={1}>
                  {c.mine ? 'You: ' : ''}{c.last}
                </Text>
              </View>
              <View style={styles.meta}>
                <Text style={[styles.time, unread && styles.timeUnread]}>{c.time}</Text>
                {unread && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{c.unread}</Text>
                  </View>
                )}
              </View>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="chatbubbles-outline" size={32} color={COLORS.deepBurgundy} />
            <Text style={styles.emptyTitle}>{q ? 'No chats match your search' : filters.includes('Unread') ? 'No unread messages' : 'No chats here yet'}</Text>
            <Text style={styles.emptyText}>{q ? 'Try a different name.' : filters.length ? 'Tap a selected filter to turn it off.' : 'New messages will show up here.'}</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  flex: { flex: 1 },
  pressed: { backgroundColor: COLORS.burgundyTint },
  content: { paddingHorizontal: 24, paddingBottom: 100 }, // room for the floating tab bar
  top: { gap: 12, marginBottom: 12 },
  showingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  showing: { fontSize: 14, color: COLORS.muted },
  clearBtn: { minHeight: 44, justifyContent: 'center' },
  clear: { fontSize: 14, fontWeight: '700', color: COLORS.deepBurgundy },
  sep: { height: 1, backgroundColor: COLORS.ashGrey },
  row: { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  avatar: { width: 52, height: 52, borderRadius: 26, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  initials: { fontSize: 17, fontWeight: '700', color: COLORS.deepBurgundy },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontSize: 16, color: COLORS.charcoal, flexShrink: 1 },
  bold: { fontWeight: '700', color: COLORS.charcoal },
  tag: { paddingHorizontal: 7, paddingVertical: 1, borderRadius: 6, borderWidth: 1, borderColor: COLORS.muted },
  tagText: { fontSize: 11, fontWeight: '700', color: COLORS.charcoal },
  last: { marginTop: 3, fontSize: 14, color: COLORS.muted },
  meta: { alignItems: 'flex-end', gap: 6 },
  time: { fontSize: 13, color: COLORS.muted },
  timeUnread: { color: COLORS.vermilion, fontWeight: '700' },
  badge: { minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.vermilion },
  badgeText: { fontSize: 12, fontWeight: '700', color: COLORS.white },
  empty: { alignItems: 'center', gap: 6, marginTop: 40 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.charcoal },
  emptyText: { fontSize: 14, color: COLORS.muted, textAlign: 'center' },
});
