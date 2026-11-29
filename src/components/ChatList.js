import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../constants/colors';
import useReduceMotion from '../hooks/useReduceMotion';
import PersonPhoto from './PersonPhoto';
import MultiChips from '../screens/homeowner/components/MultiChips';
import { TabHeader } from '../screens/roommate/components/Cards';

// The Messages tab, the same for room seekers and homeowners (consistency).
//
// Categories: Unread narrows the list; the kind chips (e.g. Owners, Roommates or
// Tenants) add up. Nothing selected = every chat.
//
// Search: a magnifying glass in the header. Tap it and it grows into a search bar
// across the header (the title fades out), with the keyboard up; the X clears the
// search and folds it back. Keeps the list calm until you need search
// (progressive disclosure); 44 pt buttons, spoken labels, Reduce motion = instant.
//
// It is chat, not mail: each row is just who it is, a small word tag, the last message and
// the time. No subject or room lines. Unread = bold name and message, a count badge and a
// time in red (never colour alone), on a plain white row.
//
// items: [{ id, name, tag, kind, unread, last, time, mine, onPress }]
const SIZE = 48; // search button: a clear, round, tappable target (above the 44 pt minimum)

function SearchHeader({ query, onQueryChange }) {
  const reduce = useReduceMotion();
  const [w, setW] = useState(0);
  const [open, setOpen] = useState(!!query);
  const [focused, setFocused] = useState(false);
  const grow = useRef(new Animated.Value(query ? 1 : 0)).current;
  const input = useRef(null);
  useEffect(() => {
    const to = open ? 1 : 0;
    if (reduce) { grow.setValue(to); } else {
      Animated.timing(grow, { toValue: to, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    }
    if (open) setTimeout(() => input.current?.focus(), reduce ? 0 : 180);
  }, [open, reduce]);
  const close = () => { onQueryChange(''); input.current?.blur(); setOpen(false); };
  const width = grow.interpolate({ inputRange: [0, 1], outputRange: [SIZE, Math.max(SIZE, w - 48)] });
  const titleOpacity = grow.interpolate({ inputRange: [0, 0.5], outputRange: [1, 0], extrapolate: 'clamp' });
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      <Animated.View style={{ opacity: titleOpacity }} pointerEvents={open ? 'none' : 'auto'} importantForAccessibility={open ? 'no-hide-descendants' : 'auto'}>
        <TabHeader title="Messages" />
      </Animated.View>
      <View style={styles.searchSlot} pointerEvents="box-none">
        <Animated.View style={[styles.searchBar, open && styles.searchBarOpen, focused && styles.searchBarFocused, { width }]}>
          <Pressable
            onPress={() => (open ? input.current?.focus() : setOpen(true))}
            accessibilityRole="button"
            accessibilityLabel={open ? 'Search messages' : 'Open search'}
            style={styles.searchIcon}
          >
            <Ionicons name={open ? 'search-outline' : 'search'} size={open ? 22 : 24} color={open ? COLORS.muted : COLORS.deepBurgundy} />
          </Pressable>
          {open && (
            <TextInput
              ref={input}
              value={query}
              onChangeText={onQueryChange}
              placeholder="Search by name"
              placeholderTextColor={COLORS.muted}
              returnKeyType="search"
              accessibilityLabel="Search messages by name"
              autoCorrect={false}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              style={styles.searchInput}
            />
          )}
          {open && (
            <Pressable onPress={close} hitSlop={6} accessibilityRole="button" accessibilityLabel="Close search" style={styles.searchIcon}>
              <Ionicons name="close" size={22} color={COLORS.charcoal} />
            </Pressable>
          )}
        </Animated.View>
      </View>
    </View>
  );
}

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
      <SearchHeader query={query} onQueryChange={onQueryChange} />
      <FlatList
        data={shown}
        keyExtractor={(c) => c.id}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.top}>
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
              accessibilityLabel={`${c.name}${c.tag ? `, ${c.tag}` : ''}${unread ? `, ${c.unread} unread` : ''}. ${c.last}. ${c.time}`}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <View style={styles.avatar}>
                <Text style={styles.initials}>{c.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</Text>
                <PersonPhoto name={c.name} />
              </View>
              <View style={styles.flex}>
                <View style={styles.nameRow}>
                  <Text style={[styles.name, unread && styles.bold]} numberOfLines={1}>{c.name}</Text>
                  {c.tag ? (
                    <View style={styles.tag}>
                      <Text style={styles.tagText}>{c.tag}</Text>
                    </View>
                  ) : null}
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
  // header search: sits over the title's row, right-aligned, grows to the left
  searchSlot: { position: 'absolute', left: 24, right: 24, top: 8, bottom: 12, alignItems: 'flex-end', justifyContent: 'center' },
  searchBar: { height: SIZE, flexDirection: 'row', alignItems: 'center', borderRadius: SIZE / 2, overflow: 'hidden', backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.ashGrey, shadowColor: COLORS.charcoal, shadowOpacity: 0.1, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
  searchBarOpen: { borderWidth: 1 },
  searchIcon: { width: SIZE - 3, height: SIZE - 3, alignItems: 'center', justifyContent: 'center' },
  // focus shows as the bar's burgundy border (instead of the browser's own outline)
  searchBarFocused: { borderColor: COLORS.deepBurgundy },
  searchInput: { flex: 1, fontSize: 15, color: COLORS.charcoal, paddingVertical: 8, outlineStyle: 'none' },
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
