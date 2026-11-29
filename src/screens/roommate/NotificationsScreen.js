import NotificationList from '../../components/NotificationList';
import { useRoommateStore } from './RoommateStore';

// Notifications (the bell on Home): the shared page (components/NotificationList.js).
// Tapping one marks it read and opens the page it's about (the room, the person, the chat...).
export default function NotificationsScreen({ navigation }) {
  const { notifications, markNotificationRead, markAllNotificationsRead, restoreNotifications } = useRoommateStore();
  const items = notifications.map((n) => ({
    id: n.id,
    icon: n.icon,
    text: n.text,
    time: n.time,
    unread: n.unread,
    onPress: () => {
      markNotificationRead(n.id);
      if (n.target) navigation.navigate(n.target.screen, n.target.params);
    },
  }));
  return (
    <NotificationList
      items={items}
      onBack={() => navigation.goBack()}
      onMarkAll={markAllNotificationsRead}
      onUndoMarkAll={restoreNotifications}
    />
  );
}
