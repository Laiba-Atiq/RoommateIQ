import { useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../constants/colors';
import AuthButton from '../components/AuthButton';
import DoorScene, { sceneHeightFor } from '../components/DoorScene';
import InfoNote from '../components/InfoNote';
import TextField from '../components/TextField';
import TextLink from '../components/TextLink';
import { emailError, fakeRequest, isEmail, loginPasswordError } from '../utils/validation';
import { login, ROLE_HOME } from '../services/auth';
import { resetTo } from '../navigation/navigationRef';

// Log in: "your front door". Uses the shared mock login (services/auth.js):
//   homeowner@gmail.com / 12345678 -> homeowner screens (HomeownerApp)
//   roommate@gmail.com  / 12345678 -> roommate screens  (RoommateApp)
// Right details: the door opens, then you're taken to your role's screens.
// Wrong details: the door rattles and stays shut, with a message saying what to do.
//
// HCI notes
//  - Real-world metaphor: as you type your email, your name appears engraved on
//    the door's nameplate; logging in opens the door. It continues the door
//    from the Welcome screen (consistency) and gives instant feedback that
//    the app recognised what you typed (Norman: feedback), without adding steps.
//  - Only two fields, the minimum needed (Shneiderman: reduce memory load).
//  - Brand palette: Off White page, Ash Grey borders, Charcoal text, Soft Cyan
//    secondary accents; burgundy only for the one primary action and links
//    (consistency, aesthetic & minimalist design).
//  - While typing, the scene shortens and zooms in on the nameplate, so the
//    door stays visible above the keyboard instead of scrolling away.
//  - Errors appear when you leave a filled field and clear as soon as it's fixed;
//    a failed attempt also rattles the door, always with a written message
//    (error prevention, colour/motion never the only signal).
//  - Keyboard "Next" moves Email -> Password, "Go" submits (tab order).
//  - Button shows a spinner while checking (visibility of system status).

// "ayesha.khan92@gmail.com" -> "Ayesha Khan"
export function nameFromEmail(email) {
  const local = (email.split('@')[0] || '').replace(/[0-9]+/g, ' ');
  return local
    .split(/[._\-+\s]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase())
    .join(' ')
    .slice(0, 24);
}

export default function EmailLoginScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [doorOpen, setDoorOpen] = useState(false);
  const [rattle, setRattle] = useState(0);
  const [focused, setFocused] = useState(null); // 'email' | 'password' | null
  const [authError, setAuthError] = useState(''); // wrong email/password from the login check
  const user = useRef(null);
  const passwordRef = useRef(null);
  const scrollRef = useRef(null);

  // Closing the keyboard (e.g. Android back) leaves the field focused; blur it
  // so the scene zooms back out.
  useEffect(() => {
    const sub = Keyboard.addListener('keyboardDidHide', () => TextInput.State.currentlyFocusedInput?.()?.blur?.());
    return () => sub.remove();
  }, []);

  // Close-up while typing: keep the door at the top, above the keyboard
  const compact = focused !== null && !doorOpen;
  useEffect(() => {
    if (compact) scrollRef.current?.scrollTo({ y: 0, animated: true });
  }, [compact]);

  // Close the door again whenever you come back to this screen
  useEffect(() => navigation.addListener('focus', () => setDoorOpen(false)), [navigation]);

  const errors = {
    email: touched.email ? emailError(email) : '',
    password: (touched.password ? loginPasswordError(password) : '') || authError,
  };
  // Editing either field clears the "doesn't match" message
  const changeEmail = (v) => {
    setEmail(v);
    setAuthError('');
  };
  const changePassword = (v) => {
    setPassword(v);
    setAuthError('');
  };
  // Flag a field when you leave it only if you typed something; empty fields are
  // flagged on submit (don't scold before the user has tried).
  const values = { email, password };
  const touch = (key) => () => values[key] && setTouched((t) => ({ ...t, [key]: true }));
  const onFocus = (key) => () => setFocused(key);
  const onBlur = (key) => () => {
    setFocused((f) => (f === key ? null : f));
    touch(key)();
  };

  const onLogIn = async () => {
    if (loading || doorOpen) return;
    setTouched({ email: true, password: true });
    if (emailError(email) || loginPasswordError(password)) {
      setRattle((n) => n + 1);
      return;
    }
    setLoading(true);
    await fakeRequest(700); // TODO: replace the mock login with the real API
    const found = login(email, password);
    setLoading(false);
    if (!found) {
      setAuthError("That email and password don't match. Check both and try again, or reset your password.");
      setRattle((n) => n + 1);
      return;
    }
    user.current = found;
    // Step back from the close-up first, then watch the door open
    Keyboard.dismiss();
    setFocused(null);
    setTimeout(() => setDoorOpen(true), compact ? 300 : 0);
  };

  // After the door has opened, go to this person's part of the app
  const onOpened = () => resetTo(ROLE_HOME[user.current.role]);

  // Short scene while typing, so the form fits above the keyboard
  const compactH = Math.round(Math.max(150, Math.min(sceneHeightFor(width) * 0.66, height * 0.24)));

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          bounces={false}
          showsVerticalScrollIndicator={false}
        >
          <DoorScene
            width={width}
            compactHeight={compactH}
            compact={compact}
            name={nameFromEmail(email)}
            open={doorOpen}
            rattle={rattle}
            onOpened={onOpened}
          />

          <View style={[styles.card, { paddingBottom: 20 + insets.bottom }]}>
            <Text style={styles.title} accessibilityRole="header">
              Welcome back
            </Text>
            {!compact && (
              <InfoNote icon="sparkles-outline" style={styles.note}>
                Type your email and watch your name appear on your door.
              </InfoNote>
            )}

            <View style={styles.form}>
              <TextField
                label="Email"
                icon="mail-outline"
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                submitBehavior="submit"
                onSubmitEditing={() => passwordRef.current?.focus()}
                value={email}
                onChangeText={changeEmail}
                onFocus={onFocus('email')}
                onBlur={onBlur('email')}
                error={errors.email}
                valid={touched.email && isEmail(email)}
              />
              <View>
                <TextField
                  ref={passwordRef}
                  label="Password"
                  icon="lock-closed-outline"
                  placeholder="Your password"
                  secure
                  autoComplete="current-password"
                  textContentType="password"
                  returnKeyType="go"
                  onSubmitEditing={onLogIn}
                  value={password}
                  onChangeText={changePassword}
                  onFocus={onFocus('password')}
                  onBlur={onBlur('password')}
                  error={errors.password}
                />
                <TextLink
                  title="Forgot password?"
                  style={styles.forgot}
                  onPress={() => navigation.navigate('ForgotPassword', { email: email.trim() })}
                />
              </View>
            </View>

            <AuthButton title="Log in" icon="door-open" variant="primary" loading={loading} onPress={onLogIn} />

            <View style={styles.footer}>
              <Text style={styles.footerText}>New to RoommateIQ?</Text>
              <TextLink title="Create account" onPress={() => navigation.replace('SignUp')} />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Back button floats over the picture */}
      <Pressable
        onPress={() => navigation.goBack()}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        style={({ pressed }) => [styles.back, { top: insets.top + 8 }, pressed && styles.pressed]}
      >
        <Ionicons name="arrow-back" size={24} color={COLORS.charcoal} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.offWhite,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
  },
  card: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 8,
    backgroundColor: COLORS.offWhite,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.charcoal,
  },
  note: {
    marginTop: 10,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 15,
    lineHeight: 21,
    color: COLORS.muted,
  },
  form: {
    gap: 14,
    marginTop: 16,
    marginBottom: 16,
  },
  forgot: {
    alignSelf: 'flex-end',
  },
  footer: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  footerText: {
    fontSize: 15,
    color: COLORS.charcoal,
  },
  back: {
    position: 'absolute',
    left: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
  },
  pressed: {
    opacity: 0.7,
  },
});
