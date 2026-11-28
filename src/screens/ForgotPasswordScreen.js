import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../constants/colors';
import AuthButton from '../components/AuthButton';
import ScreenHeader from '../components/ScreenHeader';
import TextField from '../components/TextField';
import { emailError, fakeRequest, isEmail } from '../utils/validation';

// Request a password reset link. Frontend only: the request is simulated.
//
// HCI notes
//  - Email is pre-filled from the Log in screen (reduce memory load).
//  - Ends on a clear "Check your inbox" state with one way back
//    (Shneiderman: design dialogs to yield closure).
export default function ForgotPasswordScreen({ navigation, route }) {
  const [email, setEmail] = useState(route.params?.email ?? '');
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const error = touched ? emailError(email) : '';

  const onSend = async () => {
    setTouched(true);
    if (emailError(email)) return;
    setLoading(true);
    await fakeRequest(); // TODO: call the reset-password API here
    setLoading(false);
    setSent(true);
  };

  if (sent) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar style="dark" />
        <View style={styles.done}>
          <View style={styles.doneIcon}>
            <Ionicons name="mail-open-outline" size={40} color={COLORS.success} />
          </View>
          <Text style={styles.doneTitle} accessibilityRole="header">
            Check your inbox
          </Text>
          <Text style={styles.doneText}>
            If an account exists for <Text style={styles.bold}>{email.trim()}</Text>, we've sent a link to reset
            your password. It may take a few minutes to arrive.
          </Text>
          <View style={styles.doneButton}>
            <AuthButton title="Back to log in" icon="door-open" variant="primary" onPress={() => navigation.goBack()} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ScreenHeader
            title="Reset password"
            subtitle="Enter the email you signed up with and we'll send you a reset link."
            onBack={() => navigation.goBack()}
          />
          <TextField
            label="Email"
            icon="mail-outline"
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            returnKeyType="send"
            onSubmitEditing={onSend}
            value={email}
            onChangeText={setEmail}
            onBlur={() => email.trim() && setTouched(true)}
            error={error}
            valid={touched && isEmail(email)}
            style={styles.field}
          />
          <AuthButton title="Send reset link" variant="primary" loading={loading} onPress={onSend} />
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
  },
  field: {
    marginBottom: 24,
  },
  done: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  doneIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.success,
    marginBottom: 20,
  },
  doneTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.charcoal,
  },
  doneText: {
    marginTop: 10,
    fontSize: 16,
    lineHeight: 23,
    color: COLORS.muted,
  },
  bold: {
    fontWeight: '700',
    color: COLORS.charcoal,
  },
  doneButton: {
    marginTop: 32,
  },
});
