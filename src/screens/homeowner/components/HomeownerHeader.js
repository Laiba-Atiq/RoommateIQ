import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../../constants/colors';
import { useHomeownerStore } from '../HomeownerStore';

// Top bar shown on every homeowner tab: title on the left,
// notification bell (with unread count) on the right.
export default function HomeownerHeader({ title, subtitle, right }) {
  const navigation = useNavigation();
  const unread = useHomeownerStore().unreadCount;

  return (
    <View style={styles.bar}>
      <View style={styles.titles}>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
      </View>

      {right}
      <Pressable
        onPress={() => navigation.navigate('Notifications')}
        style={({ pressed }) => [styles.bell, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={`Notifications, ${unread} unread`}
        hitSlop={8}
      >
        <Ionicons name="notifications-outline" size={24} color={COLORS.charcoal} />
        {unread > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{unread}</Text>
          </View>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
    backgroundColor: COLORS.offWhite,
  },
  titles: {
    flex: 1,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.charcoal,
    opacity: 0.7,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.charcoal,
  },
  bell: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1.5,
    borderColor: COLORS.ashGrey,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: COLORS.vermilion,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.offWhite,
  },
  badgeText: {
    color: COLORS.offWhite,
    fontSize: 10,
    fontWeight: '700',
  },
});
