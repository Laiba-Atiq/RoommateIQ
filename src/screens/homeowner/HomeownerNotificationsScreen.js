import NotificationList from '../../components/NotificationList';
import { useHomeownerStore } from './HomeownerStore';
import goTo from './goTo';

// Opened from the bell on Home: the shared page (components/NotificationList.js).
// Tapping a notification marks it read and opens the page it's about.
export default function HomeownerNotificationsScreen({ navigation }) {
  const { notifications, markRead, markAllRead, restoreNotifications } = useHomeownerStore();
  const items = notifications.map((n) => ({
    id: n.id,
    icon: n.icon,
    title: n.title,
    text: n.text,
    time: n.when,
    unread: n.unread,
    onPress: () => {
      markRead(n.id);
      goTo(navigation, n.target.screen, n.target.params);
    },
  }));
  return (
    <NotificationList
      items={items}
      onBack={() => navigation.goBack()}
      onMarkAll={markAllRead}
      onUndoMarkAll={restoreNotifications}
    />
  );
}
