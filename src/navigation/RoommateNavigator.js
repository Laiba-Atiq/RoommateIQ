import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { StatusBar } from 'expo-status-bar';
import GlassTabBar from '../components/GlassTabBar';
import RoommateHomeScreen from '../screens/roommate/RoommateHomeScreen';
import RoommateSearchScreen from '../screens/roommate/RoommateSearchScreen';
import RoommateHouseholdScreen from '../screens/roommate/RoommateHouseholdScreen';
import RoommateMessagesScreen from '../screens/roommate/RoommateMessagesScreen';
import RoommateAccountScreen from '../screens/roommate/RoommateAccountScreen';
import { profileTabListeners, withProfileLoading } from '../components/ProfileLoading';
import NotificationsScreen from '../screens/roommate/NotificationsScreen';
import FavouritesScreen from '../screens/roommate/FavouritesScreen';
import SettingsScreen from '../screens/homeowner/SettingsScreen';
import LanguageScreen from '../screens/homeowner/LanguageScreen';
import EditProfileScreen from '../screens/homeowner/EditProfileScreen';
import ChangePasswordScreen from '../screens/homeowner/ChangePasswordScreen';
import HelpScreen from '../screens/homeowner/HelpScreen';
import InfoScreen from '../screens/homeowner/InfoScreen';
import ExpensesScreen from '../screens/roommate/ExpensesScreen';
import ChoresScreen from '../screens/roommate/ChoresScreen';
import MaintenanceScreen from '../screens/roommate/MaintenanceScreen';
import SeekerRoomDetailScreen from '../screens/roommate/SeekerRoomDetailScreen';
import PersonProfileScreen from '../screens/roommate/PersonProfileScreen';
import SeekerChatScreen from '../screens/roommate/SeekerChatScreen';
import { pageLayout } from '../a11y/pageText';
import { RoommateStoreProvider, useRoommateStore } from '../screens/roommate/RoommateStore';

// Account shows a short loading moment when opened from its tab button.
const AccountTab = withProfileLoading(RoommateAccountScreen);

// ROOMMATE (room-seeker) section: Home · Search · Household · Messages · Account,
// with the floating glass tab bar (src/components/GlassTabBar.js).
const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function Tabs() {
  const { unreadChats: unread } = useRoommateStore();
  return (
    <Tab.Navigator screenLayout={pageLayout} screenOptions={{ headerShown: false }} tabBar={(props) => <GlassTabBar {...props} />}>
      <Tab.Screen name="Home" component={RoommateHomeScreen} />
      <Tab.Screen name="Search" component={RoommateSearchScreen} />
      <Tab.Screen name="Household" component={RoommateHouseholdScreen} />
      <Tab.Screen
        name="Messages"
        component={RoommateMessagesScreen}
        options={{
          tabBarBadge: unread || undefined,
          tabBarAccessibilityLabel: unread ? `Messages, ${unread} unread` : 'Messages',
        }}
      />
      <Tab.Screen name="Account" component={AccountTab} listeners={profileTabListeners} />
    </Tab.Navigator>
  );
}

export default function RoommateNavigator() {
  return (
    <RoommateStoreProvider>
      <StatusBar style="dark" />
      <Stack.Navigator screenLayout={pageLayout} screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="RoommateTabs" component={Tabs} options={{ animation: 'fade' }} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen name="Favourites" component={FavouritesScreen} />
        {/* fade, so the card's photo can grow into the page (ExpandTransition) */}
        <Stack.Screen name="SeekerRoomDetail" component={SeekerRoomDetailScreen} options={{ animation: 'fade' }} />
        <Stack.Screen name="PersonProfile" component={PersonProfileScreen} options={{ animation: 'fade' }} />
        <Stack.Screen name="SeekerChat" component={SeekerChatScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="Language" component={LanguageScreen} />
        <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
        <Stack.Screen name="Help" component={HelpScreen} />
        <Stack.Screen name="Info" component={InfoScreen} />
        <Stack.Screen name="Expenses" component={ExpensesScreen} />
        <Stack.Screen name="Chores" component={ChoresScreen} />
        <Stack.Screen name="Maintenance" component={MaintenanceScreen} />
      </Stack.Navigator>
    </RoommateStoreProvider>
  );
}
