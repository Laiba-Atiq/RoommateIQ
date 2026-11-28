import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../constants/colors';
import ScreenHeader from '../../components/ScreenHeader';
import { useHomeownerStore } from './HomeownerStore';
import goTo from './goTo';

// Opened from the bell on every homeowner tab.
// Tapping a notification marks it read and opens the page it's about.
export default function HomeownerNotificationsScreen({ navigation }) {
  const { notifications, unreadCount, markRead, markAllRead } = useHomeownerStore();

  const open = (n) => {
    markRead(n.id);
    goTo(navigation, n.target.screen, n.target.params);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={notifications}
        keyExtractor={(n) => n.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View>
            <ScreenHeader
              title="Notifications"
              subtitle={unreadCount ? `${unreadCount} unread` : 'You are all caught up'}
              onBack={() => navigation.goBack()}
            />
            {unreadCount > 0 && (
              <Pressable onPress={markAllRead} style={styles.markAll} hitSlop={8}>
                <Ionicons name="checkmark-done" size={18} color={COLORS.deepBurgundy} />
                <Text style={styles.markAllText}>Mark all as read</Text>
              </Pressable>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => open(item)}
            style={({ pressed }) => [styles.item, item.unread && styles.unread, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={`${item.unread ? 'Unread. ' : ''}${item.title}. ${item.text}`}
          >
            <View style={styles.icon}>
              <Ionicons name={item.icon} size={20} color={COLORS.deepBurgundy} />
            </View>
            <View style={styles.flex}>
              <View style={styles.titleRow}>
                <Text style={[styles.title, !item.unread && styles.titleRead]}>{item.title}</Text>
                {item.unread && <Text style={styles.newTag}>NEW</Text>}
              </View>
              <Text style={styles.text}>{item.text}</Text>
              <Text style={styles.when}>{item.when}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.charcoal} style={styles.chevron} />
          </Pressable>
        )}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { padding: 20 },
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  markAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-end',
    marginTop: -8,
    marginBottom: 14,
  },
  markAllText: { fontSize: 14, fontWeight: '600', color: COLORS.deepBurgundy },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.ashGrey,
  },
  unread: {
    borderColor: COLORS.softCyan,
    borderWidth: 1.5,
    backgroundColor: 'rgba(169, 220, 224, 0.15)',
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.ashGrey,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 15, fontWeight: '700', color: COLORS.charcoal, flexShrink: 1 },
  titleRead: { fontWeight: '600' },
  newTag: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.offWhite,
    backgroundColor: COLORS.vermilion,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
    flexShrink: 0,
  },
  text: { fontSize: 14, color: COLORS.charcoal, marginTop: 2 },
  when: { fontSize: 12, color: COLORS.charcoal, opacity: 0.6, marginTop: 6 },
  chevron: { marginLeft: 8, opacity: 0.5 },
  sep: { height: 10 },
});
