import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../constants/colors';
import ScreenHeader from '../../components/ScreenHeader';
import TextField from '../../components/TextField';
import AuthButton from '../../components/AuthButton';
import Snackbar from './components/Snackbar';

// Mock only: checks the form and confirms, nothing is sent anywhere yet.
export default function ChangePasswordScreen({ navigation }) {
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const longEnough = form.next.length >= 8;
  const hasNumber = /\d/.test(form.next);

  const onSave = () => {
    const e = {};
    if (!form.current) e.current = 'Enter your current password';
    if (!longEnough) e.next = 'Use at least 8 characters';
    else if (form.next === form.current) e.next = 'Choose a password different from your current one';
    if (form.confirm !== form.next) e.confirm = "Passwords don't match";
    setErrors(e);
    if (Object.keys(e).length) return;
    setForm({ current: '', next: '', confirm: '' });
    setDone(true);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ScreenHeader title="Change password" onBack={() => navigation.goBack()} />

          <View style={styles.group}>
            <TextField label="Current password" icon="lock-closed-outline" secure value={form.current} onChangeText={set('current')} error={errors.current} />
            <TextField label="New password" icon="key-outline" secure value={form.next} onChangeText={set('next')} error={errors.next} />

            {/* Live checklist so people know the rules before submitting */}
            <View style={styles.rules}>
              <Rule ok={longEnough} text="At least 8 characters" />
              <Rule ok={hasNumber} text="Includes a number (recommended)" />
            </View>

            <TextField label="Confirm new password" icon="key-outline" secure value={form.confirm} onChangeText={set('confirm')} error={errors.confirm} />
          </View>

          <AuthButton title="Update password" variant="primary" onPress={onSave} />
        </ScrollView>
      </KeyboardAvoidingView>

      <Snackbar visible={done} message="Password updated" onHide={() => setDone(false)} duration={3000} />
    </SafeAreaView>
  );
}

function Rule({ ok, text }) {
  return (
    <View style={styles.rule}>
      <Ionicons name={ok ? 'checkmark-circle' : 'ellipse-outline'} size={16} color={ok ? COLORS.deepBurgundy : COLORS.charcoal} style={!ok && styles.faint} />
      <Text style={[styles.ruleText, ok && styles.ruleOk]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  flex: { flex: 1 },
  content: { padding: 24, paddingBottom: 90 },
  group: { gap: 16, marginBottom: 28 },
  faint: { opacity: 0.4 },
  rules: { gap: 6, marginTop: -6 },
  rule: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ruleText: { fontSize: 13, color: COLORS.charcoal, opacity: 0.7 },
  ruleOk: { opacity: 1, color: COLORS.deepBurgundy, fontWeight: '600' },
});
