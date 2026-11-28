import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import COLORS from '../../constants/colors';
import PersonPhoto from '../../components/PersonPhoto';
import { roomById } from './data/mock';
import { useRoommateStore } from './RoommateStore';
import { TabHeader } from './components/Cards';

// Messages: conversations only (notifications live behind the bell on Home).
// Unread = bold name + a count badge (not colour alone). Tap a chat to open it.
// These are your chats as a room seeker, separate from the homeowner inbox.
export default function RoommateMessagesScreen({ navigation }) {
  const { conversations } = useRoommateStore();
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <TabHeader title="Messages" />
      <FlatList
        data={conversations}
        keyExtractor={(c) => c.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        ListEmptyComponent={<Text style={styles.empty}>No conversations yet. Message someone from Search.</Text>}
        renderItem={({ item: c }) => {
          const lastMsg = c.messages[c.messages.length - 1];
          const last = lastMsg ? `${lastMsg.from === 'me' ? 'You: ' : ''}${lastMsg.text}` : 'No messages yet';
          const time = lastMsg?.time ?? '';
          const owner = c.with.kind === 'owner';
          const about = owner ? roomById(c.with.roomId)?.title : 'Possible roommate';
          return (
          <Pressable
            onPress={() => navigation.navigate('SeekerChat', { target: c.with })}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={`${c.name}, ${owner ? 'owner of ' + about : 'possible roommate'}. ${last}. ${time}.${c.unread ? ` ${c.unread} unread.` : ''}`}
          >
            <View style={styles.avatar}>
              <Text style={styles.initials}>{c.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</Text>
              <PersonPhoto name={c.name} />
            </View>
            <View style={styles.text}>
              <Text style={[styles.name, c.unread > 0 && styles.bold]}>{c.name}</Text>
              <View style={styles.aboutRow}>
                <Ionicons name={owner ? 'key-outline' : 'person-outline'} size={12} color={COLORS.muted} />
                <Text style={styles.about} numberOfLines={1}>{owner ? `Owner · ${about}` : about}</Text>
              </View>
              <Text style={[styles.last, c.unread > 0 && styles.bold]} numberOfLines={1}>{last}</Text>
            </View>
            <View style={styles.meta}>
              <Text style={styles.time}>{time}</Text>
              {c.unread > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{c.unread}</Text>
                </View>
              )}
            </View>
          </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  list: { paddingHorizontal: 24, paddingBottom: 130 },
  sep: { height: 1, backgroundColor: COLORS.ashGrey },
  row: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  avatar: { width: 52, height: 52, borderRadius: 26, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  initials: { fontSize: 17, fontWeight: '700', color: COLORS.deepBurgundy },
  text: { flex: 1 },
  name: { fontSize: 16, color: COLORS.charcoal },
  last: { marginTop: 2, fontSize: 14, color: COLORS.muted },
  bold: { fontWeight: '700', color: COLORS.charcoal },
  pressed: { opacity: 0.7 },
  aboutRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 1 },
  about: { fontSize: 12, color: COLORS.muted, flexShrink: 1 },
  meta: { alignItems: 'flex-end', gap: 6 },
  time: { fontSize: 13, color: COLORS.muted },
  badge: { minWidth: 20, height: 20, paddingHorizontal: 5, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.deepBurgundy },
  badgeText: { fontSize: 12, fontWeight: '700', color: COLORS.white },
  empty: { fontSize: 15, color: COLORS.muted, textAlign: 'center', marginTop: 32 },
});
