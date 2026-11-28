import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../constants/colors';
import ScreenHeader from '../../components/ScreenHeader';
import { notifications } from './data/mockData';

// Opened from the bell in the top-right of every homeowner tab.
export default function HomeownerNotificationsScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={notifications}
        keyExtractor={(n) => n.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <ScreenHeader
            title="Notifications"
            subtitle={`${notifications.filter((n) => n.unread).length} unread`}
            onBack={() => navigation.goBack()}
          />
        }
        renderItem={({ item }) => (
          <View style={[styles.item, item.unread && styles.unread]}>
            <View style={styles.icon}>
              <Ionicons name={item.icon} size={20} color={COLORS.deepBurgundy} />
            </View>
            <View style={styles.flex}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.text}>{item.text}</Text>
              <Text style={styles.when}>{item.when}</Text>
            </View>
            {item.unread && <View style={styles.dot} accessibilityLabel="Unread" />}
          </View>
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
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.ashGrey,
  },
  unread: {
    borderColor: COLORS.softCyan,
    borderWidth: 1.5,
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
  title: { fontSize: 15, fontWeight: '700', color: COLORS.charcoal },
  text: { fontSize: 14, color: COLORS.charcoal, marginTop: 2 },
  when: { fontSize: 12, color: COLORS.charcoal, opacity: 0.6, marginTop: 6 },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.vermilion,
    marginTop: 4,
    marginLeft: 8,
  },
  sep: { height: 10 },
});
