import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/colors';
import { markRead, sendMessage, useChats } from '../../services/chats';
import { PEOPLE } from './data/mock';

// A chat with a possible roommate.
//
// HCI notes
//  - The header says who you're talking to and keeps a 44 pt back button (orientation).
//  - Your messages are burgundy on the right, theirs are white on the left, with the
//    time under each group: side + shape + time, not colour alone.
//  - One-tap starters while the box is empty (recognition over recall).
//  - Send is a 48 pt button, disabled until there is text.
const QUICK = ['Hi! Is this still available?', 'Can we meet this week?', 'What is the rent?', 'Thank you!'];

export default function ChatScreen({ navigation, route }) {
  const { chats } = useChats();
  const chat = chats.find((c) => c.id === route.params?.id);
  const [text, setText] = useState('');
  const scrollRef = useRef(null);
  const person = PEOPLE.find((p) => p.name === chat?.name);
  const messages = chat?.messages ?? [];
  const canSend = text.trim().length > 0;

  useEffect(() => {
    if (chat?.unread) markRead(chat.id);
  }, [chat?.id, chat?.unread]); // eslint-disable-line react-hooks/exhaustive-deps

  const send = (body) => {
    const clean = body.trim();
    if (!clean || !chat) return;
    sendMessage(chat.id, clean);
    setText('');
  };

  if (!chat) return null;
  const initials = chat.name.split(' ').map((w) => w[0]).join('').slice(0, 2);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={({ pressed }) => [styles.back, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Go back">
          <Ionicons name="arrow-back" size={22} color={COLORS.charcoal} />
        </Pressable>
        <View style={styles.avatar}>
          {person?.photo ? (
            <Image source={person.photo} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={{ top: 0, left: '50%' }} accessibilityLabel={`Photo of ${chat.name}`} />
          ) : (
            <Text style={styles.initials}>{initials}</Text>
          )}
        </View>
        <View style={styles.flex}>
          <Text style={styles.name} numberOfLines={1}>{chat.name}</Text>
          <Text style={styles.sub} numberOfLines={1}>
            {person ? `${person.org} · ${person.area}` : 'Possible roommate'}
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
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
              <Text style={styles.emptyText}>Say hello to {chat.name.split(' ')[0]}.</Text>
            </View>
          )}
          {messages.map((m, i) => {
            const mine = m.from === 'me';
            const next = messages[i + 1];
            const lastInGroup = !next || next.from !== m.from || next.time !== m.time;
            return (
              <View key={m.id} style={[styles.msgWrap, mine ? styles.mineWrap : styles.theirsWrap, lastInGroup && styles.groupGap]}>
                <View style={[styles.bubble, mine ? styles.mine : styles.theirs]} accessible accessibilityLabel={`${mine ? 'You' : chat.name}: ${m.text}`}>
                  <Text style={[styles.msgText, mine && styles.mineText]}>{m.text}</Text>
                </View>
                {lastInGroup && <Text style={[styles.msgTime, mine && styles.right]}>{m.time}</Text>}
              </View>
            );
          })}
        </ScrollView>

        {!canSend && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickBar} contentContainerStyle={styles.quick} keyboardShouldPersistTaps="handled">
            {QUICK.map((r) => (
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
            placeholderTextColor={COLORS.muted}
            value={text}
            onChangeText={setText}
            multiline
            accessibilityLabel="Message"
          />
          <Pressable
            onPress={() => send(text)}
            disabled={!canSend}
            accessibilityRole="button"
            accessibilityLabel="Send message"
            accessibilityState={{ disabled: !canSend }}
            style={({ pressed }) => [styles.send, !canSend && styles.sendOff, pressed && canSend && styles.sendPressed]}
          >
            <Ionicons name="send" size={20} color={canSend ? COLORS.white : COLORS.muted} />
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
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.ashGrey },
  back: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  avatar: { width: 44, height: 44, borderRadius: 22, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.softCyan },
  initials: { fontSize: 15, fontWeight: '700', color: COLORS.deepBurgundy },
  name: { fontSize: 16, fontWeight: '700', color: COLORS.charcoal },
  sub: { fontSize: 13, color: COLORS.muted, marginTop: 1 },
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
  msgTime: { fontSize: 12, color: COLORS.muted, marginTop: 3, marginHorizontal: 4 },
  right: { textAlign: 'right' },
  quickBar: { flexGrow: 0 },
  quick: { gap: 8, paddingHorizontal: 16, paddingVertical: 8, alignItems: 'center' },
  quickChip: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 20, backgroundColor: COLORS.softCyanTint, borderWidth: 1, borderColor: COLORS.softCyan },
  quickText: { fontSize: 14, fontWeight: '600', color: COLORS.charcoal },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12, borderTopWidth: 1, borderTopColor: COLORS.ashGrey },
  input: { flex: 1, minHeight: 48, maxHeight: 120, paddingHorizontal: 16, paddingVertical: 13, borderRadius: 24, borderWidth: 1.5, borderColor: COLORS.ashGrey, fontSize: 15, color: COLORS.charcoal, backgroundColor: COLORS.white },
  send: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.deepBurgundy },
  sendOff: { backgroundColor: COLORS.ashGrey },
  sendPressed: { backgroundColor: COLORS.burgundyPressed },
});
