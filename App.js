import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { navigationRef } from './src/navigation/navigationRef';
import SplashScreen from './src/screens/SplashScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import EmailLoginScreen from './src/screens/EmailLoginScreen';
import SignUpScreen from './src/screens/SignUpScreen';
import HomeownerNavigator from './src/navigation/HomeownerNavigator';
import RoommateNavigator from './src/navigation/RoommateNavigator';

const Stack = createNativeStackNavigator();

// Entry point. Top-level routes only — each role has its own navigator:
//   Splash (3 s) -> Welcome -> EmailLogin / SignUp
//   homeowner@gmail.com -> HomeownerApp  (src/navigation/HomeownerNavigator.js, Saood branch)
//   roommate@gmail.com  -> RoommateApp   (src/navigation/RoommateNavigator.js,  Laiba branch)
export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer ref={navigationRef}>
        <Stack.Navigator
          initialRouteName="Splash"
          screenOptions={{ headerShown: false, animation: 'fade' }}
        >
          <Stack.Screen name="Splash" component={SplashScreen} />
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen
            name="EmailLogin"
            component={EmailLoginScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="SignUp"
            component={SignUpScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen name="HomeownerApp" component={HomeownerNavigator} />
          <Stack.Screen name="RoommateApp" component={RoommateNavigator} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
