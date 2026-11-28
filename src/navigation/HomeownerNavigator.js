import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../constants/colors';
import HomeownerHomeScreen from '../screens/homeowner/HomeownerHomeScreen';
import HomeownerNotificationsScreen from '../screens/homeowner/HomeownerNotificationsScreen';
import {
  HomeownerAccountScreen,
  HomeownerMaintenanceScreen,
  HomeownerMessagesScreen,
  HomeownerRoomsScreen,
} from '../screens/homeowner/HomeownerTabPlaceholders';
import { needsAttention } from '../screens/homeowner/data/mockData';

// HOMEOWNER section (Saood branch).
//   Stack: Tabs (bottom bar) + Notifications (opened from the bell)
//   Tabs:  Home · Rooms · Maintenance · Account · Messages
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Each tab: [icon when not selected, filled icon when selected]
const TAB_ICONS = {
  Home: ['home-outline', 'home'],
  Rooms: ['bed-outline', 'bed'],
  Maintenance: ['construct-outline', 'construct'],
  Account: ['person-circle-outline', 'person-circle'],
  Messages: ['chatbubbles-outline', 'chatbubbles'],
};

const openMaintenance = needsAttention.filter((n) => n.target === 'Maintenance').length;
const unreadMessages = 3;

function HomeownerTabs() {
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.deepBurgundy,
        tabBarInactiveTintColor: 'rgba(41, 41, 41, 0.6)',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarStyle: {
          backgroundColor: COLORS.offWhite,
          borderTopColor: COLORS.ashGrey,
          height: 70 + insets.bottom,
          paddingTop: 6,
          paddingBottom: 10 + insets.bottom,
        },
        tabBarBadgeStyle: { backgroundColor: COLORS.vermilion, fontSize: 10 },
        tabBarIcon: ({ focused, color }) => (
          <Ionicons name={TAB_ICONS[route.name][focused ? 1 : 0]} size={24} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeownerHomeScreen} />
      <Tab.Screen name="Rooms" component={HomeownerRoomsScreen} />
      <Tab.Screen
        name="Maintenance"
        component={HomeownerMaintenanceScreen}
        options={{ tabBarBadge: openMaintenance || undefined }}
      />
      <Tab.Screen name="Account" component={HomeownerAccountScreen} />
      <Tab.Screen
        name="Messages"
        component={HomeownerMessagesScreen}
        options={{ tabBarBadge: unreadMessages || undefined }}
      />
    </Tab.Navigator>
  );
}

export default function HomeownerNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeownerTabs" component={HomeownerTabs} />
      <Stack.Screen
        name="Notifications"
        component={HomeownerNotificationsScreen}
        options={{ animation: 'slide_from_right' }}
      />
    </Stack.Navigator>
  );
}
