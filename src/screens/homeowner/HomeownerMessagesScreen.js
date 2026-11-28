import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import COLORS from '../../constants/colors';
import TextField from '../../components/TextField';
import { useHomeownerStore } from './HomeownerStore';
import goTo from './goTo';
import HomeownerHeader from './components/HomeownerHeader';
import { Avatar, EmptyState } from './components/HomeParts';
import { KindTag } from './components/ChatParts';
import MultiChips from './components/MultiChips';

// Toggle filters. Nothing selected = all chats.
// Unread narrows the list; Tenants and Inquiries add up (both = every kind).
const FILTERS = ['Unread', 'Tenants', 'Inquiries'];

// Messages tab: chats with tenants and with people asking about rooms.
export default function HomeownerMessagesScreen({ navigation, route }) {
  const { conversations, unreadChats, roomById } = useHomeownerStore();
  const [filters, setFilters] = useState([]);
  const [query, setQuery] = useState('');

  // Other screens can open this tab on a filter, e.g. Home → "new room inquiries"
  useEffect(() => {
    if (route.params?.filter) {
      setFilters([route.params.filter]);
      navigation.setParams({ filter: undefined });
    }
  }, [route.params?.filter]);

  const q = query.trim().toLowerCase();
  const shown = conversations.filter((c) => {
    if (filters.includes('Unread') && !c.unread) return false;
    const kinds = [filters.includes('Tenants') && 'tenant', filters.includes('Inquiries') && 'inquiry'].filter(Boolean);
    if (kinds.length && !kinds.includes(c.kind)) return false;
    if (!q) return true;
    const room = roomById(c.roomId)?.name ?? '';
    return c.name.toLowerCase().includes(q) || room.toLowerCase().includes(q);
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <HomeownerHeader
        title="Messages"
        subtitle={unreadChats ? `${unreadChats} unread chat${unreadChats > 1 ? 's' : ''}` : 'All caught up'}
      />

      <FlatList
        data={shown}
        keyExtractor={(c) => c.id}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.top}>
            <TextField
              icon="search-outline"
              placeholder="Search by name or room"
              value={query}
              onChangeText={setQuery}
              returnKeyType="search"
              accessibilityLabel="Search messages"
            />
            {/* The unread count is already in the header, so chips stay short and fit one row */}
            <MultiChips options={FILTERS} values={filters} onChange={setFilters} />
            <View style={styles.showingRow}>
              <Text style={styles.showing}>
                {filters.length ? `Showing ${describe(filters)} · ${shown.length}` : `Showing all chats · ${shown.length}`}
              </Text>
              {filters.length > 0 && (
                <Pressable onPress={() => setFilters([])} hitSlop={10} accessibilityRole="button" accessibilityLabel="Clear filters, show all chats">
                  <Text style={styles.clear}>Clear</Text>
                </Pressable>
              )}
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <ChatRow
            chat={item}
            roomName={roomById(item.roomId)?.name}
            onPress={() => goTo(navigation, 'Chat', { conversationId: item.id })}
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        ListEmptyComponent={
          <EmptyState
            icon="chatbubbles-outline"
            title={q ? 'No chats match your search' : filters.includes('Unread') ? 'No unread messages' : 'No chats here yet'}
            text={q ? 'Try a different name or room.' : filters.length ? 'Tap a selected filter to turn it off.' : 'New messages will show up here.'}
          />
        }
      />
    </SafeAreaView>
  );
}

// e.g. ['Unread', 'Inquiries'] -> "unread inquiries"
function describe(filters) {
  const unread = filters.includes('Unread') ? 'unread ' : '';
  const t = filters.includes('Tenants');
  const i = filters.includes('Inquiries');
  const kind = t && i ? 'tenant and inquiry chats' : t ? 'tenant chats' : i ? 'inquiries' : 'chats';
  return unread + kind;
}

function ChatRow({ chat, roomName, onPress }) {
  const last = chat.messages[chat.messages.length - 1];
  const unread = chat.unread > 0;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, unread && styles.rowUnread, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${chat.name}, ${chat.kind}${unread ? `, ${chat.unread} unread` : ''}. ${last?.text ?? ''}`}
    >
      <Avatar name={chat.name} />
      <View style={styles.flex}>
        <View style={styles.nameRow}>
          <Text style={[styles.name, unread && styles.bold]} numberOfLines={1}>
            {chat.name}
          </Text>
          <KindTag kind={chat.kind} />
        </View>
        {roomName ? (
          <Text style={styles.room} numberOfLines={1}>
            {roomName}
          </Text>
        ) : null}
        <Text style={[styles.preview, unread && styles.previewUnread]} numberOfLines={1}>
          {last?.from === 'me' ? 'You: ' : ''}
          {last?.text}
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={[styles.time, unread && styles.timeUnread]}>{last?.time}</Text>
        {unread && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{chat.unread}</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  content: { paddingHorizontal: 20, paddingBottom: 130 }, // room for the floating tab bar
  top: { gap: 12, marginBottom: 14 },
  showingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: -2 },
  showing: { fontSize: 13, color: COLORS.charcoal, opacity: 0.7 },
  clear: { fontSize: 14, fontWeight: '700', color: COLORS.deepBurgundy },
  sep: { height: 10 },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.ashGrey,
    minHeight: 76,
  },
  rowUnread: { borderColor: COLORS.softCyan, borderWidth: 1.5, backgroundColor: 'rgba(169, 220, 224, 0.15)' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontSize: 15, fontWeight: '600', color: COLORS.charcoal, flexShrink: 1 },
  bold: { fontWeight: '800' },
  room: { fontSize: 12, color: COLORS.deepBurgundy, fontWeight: '600', marginTop: 2 },
  preview: { fontSize: 14, color: COLORS.charcoal, opacity: 0.65, marginTop: 3 },
  previewUnread: { opacity: 1, fontWeight: '600' },
  right: { alignItems: 'flex-end', gap: 6, marginLeft: 8, alignSelf: 'stretch', justifyContent: 'center' },
  time: { fontSize: 12, color: COLORS.charcoal, opacity: 0.6 },
  timeUnread: { color: COLORS.vermilion, opacity: 1, fontWeight: '700' },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    backgroundColor: COLORS.vermilion,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontSize: 12, fontWeight: '800', color: COLORS.offWhite },
});
