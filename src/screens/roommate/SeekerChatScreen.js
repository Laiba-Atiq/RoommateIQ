import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/colors';
import SlingButton from '../homeowner/components/SlingButton';
import PersonPhoto from '../../components/PersonPhoto';
import { SEEKER_QUICK_REPLIES, personById, roomById } from './data/mock';
import { useRoommateStore } from './RoommateStore';
import { initialsOf } from './components/Cards';

// A chat on the room-seeker side: with a room's owner or a possible roommate.
// Same layout as the homeowner chat (consistency), its own conversations.
//  - Header says who it is and whether they're an owner or a roommate; tap it
//    for their profile (or the room, for an owner).
//  - One-tap starters while the box is empty (recognition over recall).
//  - Send: tap, or pull the button back like a slingshot and let go.
export default function SeekerChatScreen({ navigation, route }) {
  const target = route.params?.target ?? {};
  const { chatFor, sendMessage, markChatRead } = useRoommateStore();
  const chat = chatFor(target);
  const [text, setText] = useState('');
  const scrollRef = useRef(null);

  const isOwner = target.kind === 'owner';
  const room = isOwner ? roomById(target.roomId) : null;
  const person = !isOwner ? personById(target.personId) : null;
  const name = chat?.name ?? (isOwner ? room?.owner : person?.name) ?? 'Chat';
  const messages = chat?.messages ?? [];

  useEffect(() => {
    if (chat?.unread) markChatRead(chat.id);
  }, [chat?.id, chat?.unread]); // eslint-disable-line react-hooks/exhaustive-deps

  const send = (body) => {
    const clean = body.trim();
    if (!clean) return;
    sendMessage(target, clean);
    setText('');
  };
  const canSend = text.trim().length > 0;
  const openWho = () =>
    isOwner ? navigation.navigate('SeekerRoomDetail', { roomId: target.roomId }) : navigation.navigate('PersonProfile', { personId: target.personId });

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={({ pressed }) => [styles.back, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Go back">
          <Ionicons name="arrow-back" size={22} color={COLORS.charcoal} />
        </Pressable>
        <Pressable
          onPress={openWho}
          style={({ pressed }) => [styles.who, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={`${name}, ${isOwner ? 'room owner. Open room' : 'possible roommate. Open profile'}`}
        >
          <View style={styles.avatar}>
            <Text style={styles.initials}>{initialsOf(name)}</Text>
            <PersonPhoto name={name} />
          </View>
          <View style={styles.flex}>
            <View style={styles.nameRow}>
              <Text style={styles.name} numberOfLines={1}>{name}</Text>
              <View style={styles.tag}>
                <Ionicons name={isOwner ? 'key-outline' : 'person-outline'} size={11} color={COLORS.charcoal} />
                <Text style={styles.tagText}>{isOwner ? 'Owner' : 'Roommate'}</Text>
              </View>
            </View>
            <Text style={styles.sub} numberOfLines={1}>{isOwner ? 'Tap to see the room' : 'Tap to view profile'}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.muted} />
        </Pressable>
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}>
        {room && (
          <Pressable onPress={openWho} style={({ pressed }) => [styles.roomBar, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel={`About ${room.title}. Open room`}>
            <Ionicons name="bed-outline" size={18} color={COLORS.deepBurgundy} />
            <Text style={styles.roomText} numberOfLines={1}>
              <Text style={styles.roomName}>{room.title}</Text> · {room.rent.toLocaleString()} PKR/mo
            </Text>
            <Ionicons name="chevron-forward" size={16} color={COLORS.muted} />
          </Pressable>
        )}

        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={styles.messages}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          keyboardShouldPersistTaps="handled"
        >
          {messages.length === 0 && (
            <View style={styles.emptyChat}>
              <Ionicons name="chatbubbles-outline" size={32} color={COLORS.deepBurgundy} />
              <Text style={styles.emptyText}>Say hello to {name.split(' ')[0]}.</Text>
            </View>
          )}
          {messages.map((m, i) => {
            const mine = m.from === 'me';
            const next = messages[i + 1];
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

        {!canSend && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickBar} contentContainerStyle={styles.quick} keyboardShouldPersistTaps="handled">
            {SEEKER_QUICK_REPLIES[isOwner ? 'owner' : 'person'].map((r) => (
              <Pressable key={r} onPress={() => send(r)} style={({ pressed }) => [styles.quickChip, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel={`Send: ${r}`}>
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
          {/* tap to send, or pull it back like a slingshot and let go */}
          <SlingButton onSend={() => send(text)} disabled={!canSend} ariaLabel="Send message" />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.ashGrey },
  back: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  who: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  avatar: { width: 40, height: 40, borderRadius: 20, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.softCyan },
  initials: { fontSize: 15, fontWeight: '700', color: COLORS.deepBurgundy },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontSize: 16, fontWeight: '700', color: COLORS.charcoal, flexShrink: 1 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 3, borderWidth: 1, borderColor: COLORS.charcoal, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 1 },
  tagText: { fontSize: 11, fontWeight: '700', color: COLORS.charcoal },
  sub: { fontSize: 12, color: COLORS.muted, marginTop: 1 },
  roomBar: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 16, marginTop: 10, minHeight: 44, paddingHorizontal: 14, borderRadius: 12, backgroundColor: '#E6F4F5' },
  roomText: { flex: 1, fontSize: 14, color: COLORS.charcoal },
  roomName: { fontWeight: '700' },
  messages: { padding: 16, paddingBottom: 8 },
  emptyChat: { alignItems: 'center', gap: 8, marginTop: 40 },
  emptyText: { fontSize: 15, color: COLORS.muted },
  msgWrap: { maxWidth: '80%', marginBottom: 4 },
  mineWrap: { alignSelf: 'flex-end' },
  theirsWrap: { alignSelf: 'flex-start' },
  groupGap: { marginBottom: 14 },
  bubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18 },
  mine: { backgroundColor: COLORS.deepBurgundy, borderBottomRightRadius: 6 },
  theirs: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.ashGrey, borderBottomLeftRadius: 6 },
  msgText: { fontSize: 15, lineHeight: 21, color: COLORS.charcoal },
  mineText: { color: COLORS.offWhite },
  msgTime: { fontSize: 11, color: COLORS.muted, marginTop: 3, marginHorizontal: 4 },
  right: { textAlign: 'right' },
  quickBar: { flexGrow: 0 }, // keep the starters one row tall
  quick: { gap: 8, paddingHorizontal: 16, paddingVertical: 8, alignItems: 'center' },
  quickChip: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 20, backgroundColor: '#E6F4F5', borderWidth: 1, borderColor: COLORS.softCyan },
  quickText: { fontSize: 14, fontWeight: '600', color: COLORS.charcoal },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12, borderTopWidth: 1, borderTopColor: COLORS.ashGrey },
  input: { flex: 1, minHeight: 48, maxHeight: 120, paddingHorizontal: 16, paddingTop: 13, paddingBottom: 13, borderRadius: 24, borderWidth: 1.5, borderColor: COLORS.ashGrey, fontSize: 15, color: COLORS.charcoal, backgroundColor: COLORS.white },
});
