import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';

import COLORS from '../constants/colors';
import AuthButton from '../components/AuthButton';
import ScreenHeader from '../components/ScreenHeader';
import TextField from '../components/TextField';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// "Continue with Email": log in with email + password.
// There's no backend yet, so a valid form just shows a confirmation.
export default function EmailLoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});

  const onLogIn = () => {
    const e = {};
    if (!EMAIL_RE.test(email.trim())) e.email = 'Enter a valid email address';
    if (password.length < 6) e.password = 'Password must be at least 6 characters';
    setErrors(e);
    if (Object.keys(e).length) return;

    // TODO: call the login API here
    Alert.alert('Logged in', `Welcome back, ${email.trim()}!`);
  };

  const onForgot = () =>
    Alert.alert('Reset password', 'A password reset link will be sent to your email.');

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ScreenHeader
            title="Log in with email"
            subtitle="Good to see you again"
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
              value={email}
              onChangeText={setEmail}
              error={errors.email}
            />
            <TextField
              label="Password"
              icon="lock-closed-outline"
              placeholder="Your password"
              secure
              value={password}
              onChangeText={setPassword}
              error={errors.password}
            />
            <Text style={styles.forgot} onPress={onForgot}>
              Forgot password?
            </Text>
          </View>

          <AuthButton title="Log in" variant="primary" onPress={onLogIn} />

          <Text style={styles.footer}>
            Don't have an account?{' '}
            <Text style={styles.link} onPress={() => navigation.replace('SignUp')}>
              Sign up
            </Text>
          </Text>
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
    gap: 16,
    marginBottom: 28,
  },
  forgot: {
    alignSelf: 'flex-end',
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.deepBurgundy,
  },
  footer: {
    marginTop: 24,
    textAlign: 'center',
    fontSize: 14,
    color: COLORS.charcoal,
  },
  link: {
    color: COLORS.vermilion,
    fontWeight: '700',
  },
});
