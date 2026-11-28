import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../constants/colors';
import AuthButton from '../components/AuthButton';
import OptionChips from '../components/OptionChips';
import ScreenHeader from '../components/ScreenHeader';
import TextField from '../components/TextField';

// SAMPLE sign-up page — edit freely.
// Fields follow the project doc: name, university/workplace, city,
// gender preference and role (offering / looking / both).
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLES = ['Looking for a room', 'Offering a room', 'Both'];
const GENDER_PREFS = ['Male', 'Female', 'No preference'];

export default function SignUpScreen({ navigation }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirm: '',
    institution: '',
    city: '',
    gender: '',
    role: '',
  });
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState({});

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Enter your full name';
    if (!EMAIL_RE.test(form.email.trim())) e.email = 'Enter a valid email address';
    if (form.password.length < 6) e.password = 'At least 6 characters';
    if (form.confirm !== form.password) e.confirm = "Passwords don't match";
    if (!form.institution.trim()) e.institution = 'Enter your university or workplace';
    if (!form.city.trim()) e.city = 'Enter your city';
    if (!form.gender) e.gender = 'Choose a preference';
    if (!form.role) e.role = 'Choose what you are here for';
    if (!agreed) e.agreed = 'Please accept the terms to continue';
    return e;
  };

  const onCreate = () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    // TODO: send `form` to the sign-up API, then open the compatibility quiz
    Alert.alert(
      'Account created',
      `Welcome to RoommateIQ, ${form.name.trim().split(' ')[0]}! Next up: your compatibility quiz.`
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ScreenHeader
            title="Create account"
            subtitle="Tell us a bit about yourself to find your best match"
            onBack={() => navigation.goBack()}
          />

          <Text style={styles.section}>Your details</Text>
          <View style={styles.group}>
            <TextField
              label="Full name"
              icon="person-outline"
              placeholder="e.g. Ayesha Khan"
              autoCapitalize="words"
              value={form.name}
              onChangeText={set('name')}
              error={errors.name}
            />
            <TextField
              label="Email"
              icon="mail-outline"
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={form.email}
              onChangeText={set('email')}
              error={errors.email}
            />
            <TextField
              label="Password"
              icon="lock-closed-outline"
              placeholder="At least 6 characters"
              secure
              value={form.password}
              onChangeText={set('password')}
              error={errors.password}
            />
            <TextField
              label="Confirm password"
              icon="lock-closed-outline"
              placeholder="Type it again"
              secure
              value={form.confirm}
              onChangeText={set('confirm')}
              error={errors.confirm}
            />
          </View>

          <Text style={styles.section}>About you</Text>
          <View style={styles.group}>
            <TextField
              label="University or workplace"
              icon="school-outline"
              placeholder="e.g. FAST NUCES"
              value={form.institution}
              onChangeText={set('institution')}
              error={errors.institution}
            />
            <TextField
              label="City"
              icon="location-outline"
              placeholder="e.g. Lahore"
              autoCapitalize="words"
              value={form.city}
              onChangeText={set('city')}
              error={errors.city}
            />
            <OptionChips
              label="Roommate gender preference"
              options={GENDER_PREFS}
              value={form.gender}
              onChange={set('gender')}
              error={errors.gender}
            />
            <OptionChips
              label="I am..."
              options={ROLES}
              value={form.role}
              onChange={set('role')}
              error={errors.role}
            />
          </View>

          <Pressable style={styles.termsRow} onPress={() => setAgreed(!agreed)}>
            <View style={[styles.checkbox, agreed && styles.checkboxOn]}>
              {agreed && <Ionicons name="checkmark" size={16} color={COLORS.offWhite} />}
            </View>
            <Text style={styles.termsText}>
              I agree to the <Text style={styles.bold}>Terms of Service</Text> and{' '}
              <Text style={styles.bold}>Privacy Policy</Text>
            </Text>
          </Pressable>
          {errors.agreed ? <Text style={styles.error}>{errors.agreed}</Text> : null}

          <View style={styles.cta}>
            <AuthButton title="Create account" variant="primary" onPress={onCreate} />
          </View>

          <Text style={styles.footer}>
            Already have an account?{' '}
            <Text style={styles.link} onPress={() => navigation.replace('EmailLogin')}>
              Log in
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
    paddingBottom: 40,
  },
  section: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: COLORS.deepBurgundy,
    marginBottom: 12,
  },
  group: {
    gap: 16,
    marginBottom: 28,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: COLORS.ashGrey,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  checkboxOn: {
    backgroundColor: COLORS.deepBurgundy,
    borderColor: COLORS.deepBurgundy,
  },
  termsText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.charcoal,
  },
  bold: {
    fontWeight: '700',
  },
  error: {
    marginTop: 4,
    fontSize: 12,
    color: COLORS.vermilion,
  },
  cta: {
    marginTop: 24,
  },
  footer: {
    marginTop: 20,
    textAlign: 'center',
    fontSize: 14,
    color: COLORS.charcoal,
  },
  link: {
    color: COLORS.vermilion,
    fontWeight: '700',
  },
});
