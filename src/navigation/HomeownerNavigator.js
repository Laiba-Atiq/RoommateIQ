import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import GlassTabBar from '../components/GlassTabBar';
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
import { profileTabListeners, withProfileLoading } from '../components/ProfileLoading';
import EditProfileScreen from '../screens/homeowner/EditProfileScreen';
import SettingsScreen from '../screens/homeowner/SettingsScreen';
import LanguageScreen from '../screens/homeowner/LanguageScreen';
import ChangePasswordScreen from '../screens/homeowner/ChangePasswordScreen';
import EarningsScreen from '../screens/homeowner/EarningsScreen';
import HelpScreen from '../screens/homeowner/HelpScreen';
import InfoScreen from '../screens/homeowner/InfoScreen';
import { pageLayout } from '../a11y/pageText';

// Account shows a short loading moment when opened from its tab button.
const AccountTab = withProfileLoading(HomeownerAccountScreen);

// HOMEOWNER section (Saood branch).
//   Stack: Tabs (bottom bar) + pages opened on top of them
//   Tabs:  Home · Rooms · Maintenance · Messages · Account
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Ionicons base names: the bar shows "<name>-outline" when not selected and
// the filled icon when selected.
const TAB_ICONS = {
  Home: 'home',
  Rooms: 'bed',
  Maintenance: 'construct',
  Messages: 'chatbubbles',
  Account: 'person-circle',
};

// Same floating glass bar as the room-seeker side (consistency): the colour
// drains from the old tab and travels as droplets to the new one.
function HomeownerTabs() {
  const { activeRequestsCount, unreadChats } = useHomeownerStore();
  return (
    <Tab.Navigator
      screenLayout={pageLayout}
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <GlassTabBar {...props} icons={TAB_ICONS} />}
    >
      <Tab.Screen name="Home" component={HomeownerHomeScreen} />
      <Tab.Screen name="Rooms" component={HomeownerRoomsScreen} />
      <Tab.Screen
        name="Maintenance"
        component={HomeownerMaintenanceScreen}
        options={{
          tabBarBadge: activeRequestsCount || undefined,
          tabBarAccessibilityLabel: activeRequestsCount ? `Maintenance, ${activeRequestsCount} open` : 'Maintenance',
        }}
      />
      <Tab.Screen
        name="Messages"
        component={HomeownerMessagesScreen}
        options={{
          tabBarBadge: unreadChats || undefined,
          tabBarAccessibilityLabel: unreadChats ? `Messages, ${unreadChats} unread` : 'Messages',
        }}
      />
      <Tab.Screen name="Account" component={AccountTab} listeners={profileTabListeners} />
    </Tab.Navigator>
  );
}

export default function HomeownerNavigator() {
  return (
    <HomeownerStoreProvider>
      <Stack.Navigator screenLayout={pageLayout} screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="HomeownerTabs" component={HomeownerTabs} options={{ animation: 'fade' }} />
        <Stack.Screen name="Notifications" component={HomeownerNotificationsScreen} />
        <Stack.Screen name="Reviews" component={HomeownerReviewsScreen} />
        <Stack.Screen name="GuestProfile" component={GuestProfileScreen} options={{ animation: 'fade' }} />
        {/* fade, so the card's photo can grow into the page (ExpandTransition) */}
        <Stack.Screen name="RoomDetail" component={RoomDetailScreen} options={{ animation: 'fade' }} />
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
