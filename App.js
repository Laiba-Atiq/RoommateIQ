import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { navigationRef } from './src/navigation/navigationRef';
import SplashScreen from './src/screens/SplashScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import EmailLoginScreen from './src/screens/EmailLoginScreen';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import SignUpScreen from './src/screens/SignUpScreen';
import LegalScreen from './src/screens/LegalScreen';
import HomeownerNavigator from './src/navigation/HomeownerNavigator';
import RoommateNavigator from './src/navigation/RoommateNavigator';

const Stack = createNativeStackNavigator();

// Entry point. Top-level routes only — each role has its own navigator:
//   Splash (2 s, tap to skip) -> Welcome -> Log in (door) / Create account (3 steps)
//   Log in -> Forgot password · Create account -> Terms / Privacy
//   homeowner@gmail.com -> HomeownerApp  (src/navigation/HomeownerNavigator.js, Saood branch)
//   roommate@gmail.com  -> RoommateApp   (src/navigation/RoommateNavigator.js,  Laiba branch)
export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer ref={navigationRef}>
        <Stack.Navigator
          initialRouteName="Splash"
          screenOptions={{ headerShown: false, animation: 'slide_from_right' }}
        >
          <Stack.Screen name="Splash" component={SplashScreen} options={{ animation: 'fade' }} />
          <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ animation: 'fade' }} />
          <Stack.Screen name="EmailLogin" component={EmailLoginScreen} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          <Stack.Screen name="SignUp" component={SignUpScreen} />
          <Stack.Screen name="Legal" component={LegalScreen} options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="HomeownerApp" component={HomeownerNavigator} options={{ animation: 'fade' }} />
          <Stack.Screen name="RoommateApp" component={RoommateNavigator} options={{ animation: 'fade' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
