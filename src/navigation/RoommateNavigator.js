import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';

import GlassTabBar from '../components/GlassTabBar';
import RoommateHomeScreen from '../screens/roommate/RoommateHomeScreen';
import RoommateSearchScreen from '../screens/roommate/RoommateSearchScreen';
import RoommateHouseholdScreen from '../screens/roommate/RoommateHouseholdScreen';
import RoommateMessagesScreen from '../screens/roommate/RoommateMessagesScreen';
import RoommateAccountScreen from '../screens/roommate/RoommateAccountScreen';
import NotificationsScreen from '../screens/roommate/NotificationsScreen';
import FavouritesScreen from '../screens/roommate/FavouritesScreen';
import RoomDetailScreen from '../screens/roommate/RoomDetailScreen';
import PersonDetailScreen from '../screens/roommate/PersonDetailScreen';
import ExpensesScreen from '../screens/roommate/ExpensesScreen';
import ChoresScreen from '../screens/roommate/ChoresScreen';
import MaintenanceScreen from '../screens/roommate/MaintenanceScreen';
import ChatScreen from '../screens/roommate/ChatScreen';
import { useChats } from '../services/chats';

// ROOMMATE (room-seeker) section: Home · Search · Household · Messages · Account,
// with the floating glass tab bar (src/components/GlassTabBar.js).
const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function Tabs() {
  const { unread } = useChats();
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={(props) => <GlassTabBar {...props} />}>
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
      <Tab.Screen name="Account" component={RoommateAccountScreen} />
    </Tab.Navigator>
  );
}

export default function RoommateNavigator() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="RoommateTabs" component={Tabs} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen name="Favourites" component={FavouritesScreen} />
        <Stack.Screen name="Chat" component={ChatScreen} />
        <Stack.Screen name="Expenses" component={ExpensesScreen} />
        <Stack.Screen name="Chores" component={ChoresScreen} />
        <Stack.Screen name="Maintenance" component={MaintenanceScreen} />
        <Stack.Screen name="RoomDetail" component={RoomDetailScreen} />
        <Stack.Screen name="PersonDetail" component={PersonDetailScreen} />
      </Stack.Navigator>
    </>
  );
}
