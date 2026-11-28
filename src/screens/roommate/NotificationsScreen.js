import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/colors';
import ScreenHeader from '../../components/ScreenHeader';
import { useRoommateStore } from './RoommateStore';

// Notifications (the bell on Home). New ones: bold text + a dot + the word "New"
// for screen readers, so it isn't colour alone. Tapping one marks it read and
// opens the page it's about (the room, the person, the chat...).
export default function NotificationsScreen({ navigation }) {
  const { notifications, markNotificationRead } = useRoommateStore();
  const open = (n) => {
    markNotificationRead(n.id);
    if (n.target) navigation.navigate(n.target.screen, n.target.params);
  };
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title="Notifications" onBack={() => navigation.goBack()} />
        <View style={styles.list}>
          {notifications.map((n) => (
            <Pressable
              key={n.id}
              onPress={() => open(n)}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={`${n.unread ? 'New. ' : ''}${n.text}. ${n.time}`}
            >
              <View style={styles.tile}>
                <Ionicons name={n.icon} size={22} color={COLORS.deepBurgundy} />
              </View>
              <View style={styles.text}>
                <Text style={[styles.msg, n.unread && styles.bold]}>{n.text}</Text>
                <Text style={styles.time}>{n.time}</Text>
              </View>
              {n.unread && <View style={styles.dot} />}
              <Ionicons name="chevron-forward" size={18} color={COLORS.muted} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { padding: 24 },
  list: { gap: 4 },
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  tile: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  text: { flex: 1 },
  msg: { fontSize: 15, lineHeight: 21, color: COLORS.charcoal },
  bold: { fontWeight: '700' },
  pressed: { opacity: 0.7 },
  time: { marginTop: 2, fontSize: 13, color: COLORS.muted },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.deepBurgundy },
});
