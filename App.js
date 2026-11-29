import { createElement, useRef, useState } from 'react';
import { Platform, View, useWindowDimensions } from 'react-native';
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
import RoleChoiceScreen from './src/screens/RoleChoiceScreen';
import SeekerSetupScreen from './src/screens/SeekerSetupScreen';
import HomeownerNavigator from './src/navigation/HomeownerNavigator';
import { pageLayout } from './src/a11y/pageText';
import RoommateNavigator from './src/navigation/RoommateNavigator';
import AccessibilityScreen from './src/screens/AccessibilityScreen';
import Zoom from './src/a11y/Zoom';
import A11yDock from './src/a11y/A11yDock';
import FeedbackHost from './src/components/FeedbackHost';
import { ExpandProvider } from './src/components/ExpandTransition';
import { useA11y } from './src/a11y/settings';
import { noteRoute } from './src/a11y/voice';

const Stack = createNativeStackNavigator();

// Entry point. Top-level routes only — each role has its own navigator:
//   Splash (2 s, tap to skip) -> Welcome -> Log in (door) / Create account (3 steps)
//   Log in -> Forgot password · Create account -> Terms / Privacy
//   Log in / Sign up -> RoleChoice: Find a room (RoommateApp) / List a room (HomeownerApp)
//   homeowner@gmail.com -> HomeownerApp  (src/navigation/HomeownerNavigator.js, Saood branch)
//   roommate@gmail.com  -> RoommateApp   (src/navigation/RoommateNavigator.js,  Laiba branch)
//
// Accessibility (both sides): the whole app sits inside <Zoom>, the floating
// accessibility button (voice commands, zoom) shows once you're in either side,
// and changing the colour-vision mode redraws every screen in the new colours
// (the app is re-created at the same screen, so you stay where you were).
const SIDE_ROUTES = ['HomeownerApp', 'RoommateApp'];

function AppContent() {
  const { colorMode } = useA11y();
  const navState = useRef(undefined);
  const [root, setRoot] = useState('Splash');
  const onStateChange = (state) => {
    navState.current = state;
    const name = state?.routes?.[state.index]?.name;
    noteRoute(name);
    setRoot(name);
  };
  return (
    <SafeAreaProvider>
      <Zoom>
        <ExpandProvider>
        <NavigationContainer key={colorMode} ref={navigationRef} initialState={navState.current} onStateChange={onStateChange}>
          <Stack.Navigator
            screenLayout={pageLayout}
            initialRouteName="Splash"
            screenOptions={{ headerShown: false, animation: 'slide_from_right' }}
          >
            <Stack.Screen name="Splash" component={SplashScreen} options={{ animation: 'fade' }} />
            <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ animation: 'fade' }} />
            <Stack.Screen name="EmailLogin" component={EmailLoginScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
            <Stack.Screen name="SignUp" component={SignUpScreen} />
            <Stack.Screen name="Legal" component={LegalScreen} options={{ animation: 'slide_from_bottom' }} />
            <Stack.Screen name="RoleChoice" component={RoleChoiceScreen} options={{ animation: 'fade' }} />
            <Stack.Screen name="SeekerSetup" component={SeekerSetupScreen} />
            <Stack.Screen name="HomeownerApp" component={HomeownerNavigator} options={{ animation: 'fade' }} />
            <Stack.Screen name="RoommateApp" component={RoommateNavigator} options={{ animation: 'fade' }} />
            <Stack.Screen name="Accessibility" component={AccessibilityScreen} />
          </Stack.Navigator>
        </NavigationContainer>
        </ExpandProvider>
        <FeedbackHost />
        {SIDE_ROUTES.includes(root) && <A11yDock />}
      </Zoom>
    </SafeAreaProvider>
  );
}

// Web preview only: on a desktop browser (or Claude's preview pane) the app is
// drawn inside a 390 x 844 phone-sized frame, scaled down to fit the window, so
// screens are laid out for a phone whatever size the window is. On a real phone
// (or Expo Go) the app renders normally.
const PHONE = { w: 390, h: 844 };

function PhoneFrame() {
  const { width, height } = useWindowDimensions();
  const scale = Math.min(1, (width - 24) / PHONE.w, (height - 24) / PHONE.h);
  return (
    <View style={{ flex: 1, backgroundColor: '#E6E3E1', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <View style={{ width: PHONE.w * scale, height: PHONE.h * scale, borderRadius: 28 * scale, overflow: 'hidden', backgroundColor: '#000' }}>
        {createElement('iframe', {
          src: window.location.href,
          title: 'RoommateIQ phone preview',
          style: { width: PHONE.w, height: PHONE.h, flexShrink: 0, border: 0, transform: `scale(${scale})`, transformOrigin: 'top left' },
        })}
      </View>
    </View>
  );
}

export default function App() {
  const onDesktopWeb =
    Platform.OS === 'web' &&
    typeof window !== 'undefined' &&
    window.self === window.top &&
    !/Android|iPhone|iPad|Mobi/i.test(navigator.userAgent);
  return onDesktopWeb ? <PhoneFrame /> : <AppContent />;
}
