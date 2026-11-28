import { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../constants/colors';
import { useHomeownerStore } from './HomeownerStore';
import goTo from './goTo';
import { Avatar } from './components/HomeParts';
import { KindTag } from './components/ChatParts';
import { QUICK_REPLIES, formatPKR, guestById } from './data/mockData';

// One conversation. Opened from the Messages tab, a notification, or
// "Message tenant" (params.guestId — a chat is created on the first message).
export default function ChatScreen({ navigation, route }) {
  const { conversationById, conversationWithGuest, markChatRead, sendMessage, roomById } = useHomeownerStore();
  const { guestId, roomId } = route.params ?? {};
  const [chatId, setChatId] = useState(
    route.params?.conversationId ?? (guestId ? conversationWithGuest(guestId)?.id : undefined)
  );
  const [text, setText] = useState('');
  const scrollRef = useRef(null);

  const chat = conversationById(chatId);
  const guest = guestById(chat?.guestId ?? guestId);
  const person = chat ?? { name: guest?.name ?? 'Guest', guestId, kind: 'tenant', roomId, messages: [] };
  const room = roomById(person.roomId);

  // Opening a chat marks it as read (updates the tab badge)
  useEffect(() => {
    if (chat?.unread) markChatRead(chat.id);
  }, [chat?.id, chat?.unread]);

  const send = (body) => {
    const clean = body.trim();
    if (!clean) return;
    const id = sendMessage({ conversationId: chatId, guestId: person.guestId, roomId: person.roomId, text: clean });
    setChatId(id);
    setText('');
  };

  const openProfile = () => person.guestId && goTo(navigation, 'GuestProfile', { guestId: person.guestId });
  const canSend = text.trim().length > 0;

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header: back, who you're talking to (tap for profile) */}
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={6}
        >
          <Ionicons name="arrow-back" size={22} color={COLORS.charcoal} />
        </Pressable>
        <Pressable
          onPress={openProfile}
          disabled={!person.guestId}
          style={({ pressed }) => [styles.who, pressed && styles.pressed]}
          accessibilityRole={person.guestId ? 'button' : undefined}
          accessibilityLabel={person.guestId ? `${person.name}, open profile` : person.name}
        >
          <Avatar name={person.name} size={40} style={styles.avatar} />
          <View style={styles.flex}>
            <View style={styles.nameRow}>
              <Text style={styles.name} numberOfLines={1}>
                {person.name}
              </Text>
              <KindTag kind={person.kind} />
            </View>
            <Text style={styles.sub} numberOfLines={1}>
              {person.guestId ? 'Tap to view profile' : 'Interested in your room'}
            </Text>
          </View>
          {person.guestId && <Ionicons name="chevron-forward" size={18} color={COLORS.charcoal} style={styles.faint} />}
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        {/* Which room this chat is about */}
        {room && (
          <Pressable
            onPress={() => goTo(navigation, 'RoomDetail', { roomId: room.id })}
            style={({ pressed }) => [styles.roomBar, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={`About ${room.name}. Open room`}
          >
            <Ionicons name="bed-outline" size={18} color={COLORS.deepBurgundy} />
            <Text style={styles.roomText} numberOfLines={1}>
              <Text style={styles.roomName}>{room.name}</Text> · {formatPKR(room.rent)}/mo
            </Text>
            <Ionicons name="chevron-forward" size={16} color={COLORS.charcoal} style={styles.faint} />
          </Pressable>
        )}

        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={styles.messages}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          keyboardShouldPersistTaps="handled"
        >
          {person.messages.length === 0 && (
            <View style={styles.emptyChat}>
              <Ionicons name="chatbubbles-outline" size={32} color={COLORS.deepBurgundy} />
              <Text style={styles.emptyText}>Start the conversation with {person.name.split(' ')[0]}.</Text>
            </View>
          )}
          {person.messages.map((m, i) => {
            const mine = m.from === 'me';
            const next = person.messages[i + 1];
            const lastInGroup = !next || next.from !== m.from || next.time !== m.time;
            return (
              <View key={m.id} style={[styles.msgWrap, mine ? styles.mineWrap : styles.theirsWrap, lastInGroup && styles.groupGap]}>
                <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
                  <Text style={[styles.msgText, mine && styles.mineText]}>{m.text}</Text>
                </View>
                {lastInGroup && <Text style={[styles.msgTime, mine && styles.right]}>{m.time}</Text>}
              </View>
            );
          })}
        </ScrollView>

        {/* One-tap replies for common answers (hidden while typing) */}
        {!canSend && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.quickBar}
            contentContainerStyle={styles.quick}
            keyboardShouldPersistTaps="handled"
          >
            {QUICK_REPLIES[person.kind].map((r) => (
              <Pressable
                key={r}
                onPress={() => send(r)}
                style={({ pressed }) => [styles.quickChip, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel={`Send: ${r}`}
              >
                <Text style={styles.quickText}>{r}</Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Write a message…"
            placeholderTextColor="#8A8A8A"
            value={text}
            onChangeText={setText}
            multiline
            accessibilityLabel="Message"
          />
          <Pressable
            onPress={() => send(text)}
            disabled={!canSend}
            style={({ pressed }) => [styles.send, !canSend && styles.sendOff, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Send message"
            accessibilityState={{ disabled: !canSend }}
          >
            <Ionicons name="send" size={20} color={canSend ? COLORS.offWhite : COLORS.charcoal} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  faint: { opacity: 0.5 },
  right: { textAlign: 'right' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.ashGrey,
  },
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.ashGrey,
    alignItems: 'center',
    justifyContent: 'center',
  },
  who: { flex: 1, flexDirection: 'row', alignItems: 'center', minHeight: 48 },
  avatar: { marginRight: 10 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontSize: 16, fontWeight: '700', color: COLORS.charcoal, flexShrink: 1 },
  sub: { fontSize: 12, color: COLORS.charcoal, opacity: 0.6, marginTop: 1 },

  roomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginTop: 10,
    paddingHorizontal: 12,
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(169, 220, 224, 0.3)',
  },
  roomText: { flex: 1, fontSize: 13, color: COLORS.charcoal },
  roomName: { fontWeight: '700' },

  messages: { padding: 16, paddingBottom: 8 },
  emptyChat: { alignItems: 'center', gap: 8, paddingVertical: 40 },
  emptyText: { fontSize: 14, color: COLORS.charcoal, opacity: 0.7 },
  msgWrap: { maxWidth: '80%', marginBottom: 4 },
  mineWrap: { alignSelf: 'flex-end' },
  theirsWrap: { alignSelf: 'flex-start' },
  groupGap: { marginBottom: 14 },
  bubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18 },
  mine: { backgroundColor: COLORS.deepBurgundy, borderBottomRightRadius: 6 },
  theirs: { backgroundColor: COLORS.offWhite, borderWidth: 1, borderColor: COLORS.ashGrey, borderBottomLeftRadius: 6 },
  msgText: { fontSize: 15, lineHeight: 21, color: COLORS.charcoal },
  mineText: { color: COLORS.offWhite },
  msgTime: { fontSize: 11, color: COLORS.charcoal, opacity: 0.55, marginTop: 4, marginHorizontal: 4 },

  quickBar: { flexGrow: 0 },
  quick: { paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
  quickChip: {
    paddingHorizontal: 14,
    height: 40,
    justifyContent: 'center',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: COLORS.softCyan,
    backgroundColor: 'rgba(169, 220, 224, 0.2)',
  },
  quickText: { fontSize: 13, fontWeight: '600', color: COLORS.charcoal },

  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.ashGrey,
  },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 120,
    paddingHorizontal: 16,
    paddingTop: 13,
    paddingBottom: 13,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: COLORS.ashGrey,
    fontSize: 15,
    color: COLORS.charcoal,
  },
  send: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.deepBurgundy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendOff: { backgroundColor: COLORS.ashGrey },
});
