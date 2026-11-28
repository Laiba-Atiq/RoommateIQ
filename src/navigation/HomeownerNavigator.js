import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../constants/colors';
import { HomeownerStoreProvider, useHomeownerStore } from '../screens/homeowner/HomeownerStore';
import HomeownerHomeScreen from '../screens/homeowner/HomeownerHomeScreen';
import HomeownerRoomsScreen from '../screens/homeowner/HomeownerRoomsScreen';
import HomeownerNotificationsScreen from '../screens/homeowner/HomeownerNotificationsScreen';
import HomeownerReviewsScreen from '../screens/homeowner/HomeownerReviewsScreen';
import GuestProfileScreen from '../screens/homeowner/GuestProfileScreen';
import RoomDetailScreen from '../screens/homeowner/RoomDetailScreen';
import AddRoomScreen from '../screens/homeowner/AddRoomScreen';
import RoomVerificationScreen from '../screens/homeowner/RoomVerificationScreen';
import HomeownerMaintenanceScreen from '../screens/homeowner/HomeownerMaintenanceScreen';
import MaintenanceDetailScreen from '../screens/homeowner/MaintenanceDetailScreen';
import HomeownerMessagesScreen from '../screens/homeowner/HomeownerMessagesScreen';
import ChatScreen from '../screens/homeowner/ChatScreen';
import HomeownerAccountScreen from '../screens/homeowner/HomeownerAccountScreen';
import EditProfileScreen from '../screens/homeowner/EditProfileScreen';
import SettingsScreen from '../screens/homeowner/SettingsScreen';
import LanguageScreen from '../screens/homeowner/LanguageScreen';
import ChangePasswordScreen from '../screens/homeowner/ChangePasswordScreen';
import EarningsScreen from '../screens/homeowner/EarningsScreen';
import HelpScreen from '../screens/homeowner/HelpScreen';
import InfoScreen from '../screens/homeowner/InfoScreen';

// HOMEOWNER section (Saood branch).
//   Stack: Tabs (bottom bar) + pages opened on top of them
//   Tabs:  Home · Rooms · Maintenance · Messages · Account
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Each tab: [icon when not selected, filled icon when selected]
const TAB_ICONS = {
  Home: ['home-outline', 'home'],
  Rooms: ['bed-outline', 'bed'],
  Maintenance: ['construct-outline', 'construct'],
  Messages: ['chatbubbles-outline', 'chatbubbles'],
  Account: ['person-circle-outline', 'person-circle'],
};

function HomeownerTabs() {
  const insets = useSafeAreaInsets();
  const { activeRequestsCount, unreadChats } = useHomeownerStore();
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
        options={{ tabBarBadge: activeRequestsCount || undefined }}
      />
      <Tab.Screen
        name="Messages"
        component={HomeownerMessagesScreen}
        options={{ tabBarBadge: unreadChats || undefined }}
      />
      <Tab.Screen name="Account" component={HomeownerAccountScreen} />
    </Tab.Navigator>
  );
}

export default function HomeownerNavigator() {
  return (
    <HomeownerStoreProvider>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="HomeownerTabs" component={HomeownerTabs} options={{ animation: 'fade' }} />
        <Stack.Screen name="Notifications" component={HomeownerNotificationsScreen} />
        <Stack.Screen name="Reviews" component={HomeownerReviewsScreen} />
        <Stack.Screen name="GuestProfile" component={GuestProfileScreen} />
        <Stack.Screen name="RoomDetail" component={RoomDetailScreen} />
        <Stack.Screen name="AddRoom" component={AddRoomScreen} />
        <Stack.Screen name="RoomVerification" component={RoomVerificationScreen} />
        <Stack.Screen name="MaintenanceDetail" component={MaintenanceDetailScreen} />
        <Stack.Screen name="Chat" component={ChatScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="Language" component={LanguageScreen} />
        <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
        <Stack.Screen name="Earnings" component={EarningsScreen} />
        <Stack.Screen name="Help" component={HelpScreen} />
        <Stack.Screen name="Info" component={InfoScreen} />
      </Stack.Navigator>
    </HomeownerStoreProvider>
  );
}
