import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';

import COLORS from '../constants/colors';
import AuthButton from '../components/AuthButton';
import ScreenHeader from '../components/ScreenHeader';
import TextField from '../components/TextField';
import TextLink from '../components/TextLink';
import { emailError, fakeRequest, isEmail, loginPasswordError } from '../utils/validation';
import { notify } from '../utils/notify';

// Log in with email + password. Frontend only: the request is simulated.
//
// HCI notes
//  - Door symbol matches the "Log in" button on Welcome (consistency).
//  - Errors appear when you leave a field, and clear as soon as it's fixed
//    (error prevention, informative feedback).
//  - Keyboard "Next" moves Email -> Password, "Go" submits (tab order, efficiency).
//  - Button shows a spinner while logging in (visibility of system status).
export default function EmailLoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef(null);

  const errors = {
    email: touched.email ? emailError(email) : '',
    password: touched.password ? loginPasswordError(password) : '',
  };
  // Flag a field when you leave it only if you typed something; empty fields are
  // flagged on submit. Stops errors popping up (and shifting the layout) just
  // because you tapped past a field (error prevention, don't blame the user).
  const values = { email, password };
  const touch = (key) => () => values[key] && setTouched((t) => ({ ...t, [key]: true }));

  const onLogIn = async () => {
    setTouched({ email: true, password: true });
    if (emailError(email) || loginPasswordError(password)) return;

    setLoading(true);
    await fakeRequest(); // TODO: call the login API here
    setLoading(false);
    notify('Welcome back!', 'You are now logged in.');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ScreenHeader
            symbol="door-open"
            title="Log in"
            subtitle="Good to see you again."
            onBack={() => navigation.goBack()}
          />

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
              onChangeText={setEmail}
              onBlur={touch('email')}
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
                onChangeText={setPassword}
                onBlur={touch('password')}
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
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.offWhite,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: 24,
    flexGrow: 1,
  },
  form: {
    gap: 18,
    marginBottom: 24,
  },
  forgot: {
    alignSelf: 'flex-end',
  },
  footer: {
    marginTop: 'auto',
    paddingTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  footerText: {
    fontSize: 15,
    color: COLORS.charcoal,
  },
});
