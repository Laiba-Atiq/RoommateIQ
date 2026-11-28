import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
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
import ErrorText from '../components/ErrorText';
import OptionChips from '../components/OptionChips';
import ScreenHeader from '../components/ScreenHeader';
import StepProgress from '../components/StepProgress';
import TextField from '../components/TextField';
import TextLink from '../components/TextLink';
import { confirmDiscard, notify } from '../utils/notify';
import {
  PASSWORD_RULES,
  emailError,
  fakeRequest,
  isEmail,
  isStrongPassword,
  nameError,
  newPasswordError,
} from '../utils/validation';

// Create account in 3 short steps. Frontend only: the request is simulated.
// Fields follow the project doc: name, university/workplace, city,
// gender preference and role (offering / looking / both).
//
// HCI notes
//  - 3 steps of 2–4 fields instead of one long page, with "Step x of 3"
//    (simplify task structure, 7±2, visibility of system status).
//  - Back (header arrow or Android back) returns to the previous step and keeps
//    everything typed; leaving with data asks first (user control, forgiveness).
//  - Live password checklist turns ✓ green as each rule is met (feedback,
//    error prevention, recognition rather than recall).
//  - City and role are picked, not typed (constraints, recognition).
//  - Terms box starts unticked and the documents are readable before agreeing
//    (ethical design: informed consent, no pre-checked boxes).
const STEPS = ['Account', 'About you', 'Preferences'];
const CITIES = ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Other'];
const ROLES = ['Looking for a room', 'Offering a room', 'Both'];
const GENDER_PREFS = ['Female', 'Male', 'No preference'];

const STEP_FIELDS = [
  ['name', 'email', 'password', 'confirm'],
  ['institution', 'city', 'cityOther'],
  ['role', 'gender', 'agreed'],
];

const EMPTY = {
  name: '',
  email: '',
  password: '',
  confirm: '',
  institution: '',
  city: '',
  cityOther: '',
  role: '',
  gender: '',
  agreed: false,
};

function fieldError(key, f) {
  switch (key) {
    case 'name':
      return nameError(f.name);
    case 'email':
      return emailError(f.email);
    case 'password':
      return newPasswordError(f.password);
    case 'confirm':
      if (!f.confirm) return 'Type your password again';
      return f.confirm !== f.password ? "Passwords don't match. Retype the same password." : '';
    case 'institution':
      return f.institution.trim() ? '' : 'Enter your university or workplace';
    case 'city':
      return f.city ? '' : 'Choose your city';
    case 'cityOther':
      return f.city === 'Other' && !f.cityOther.trim() ? 'Type the name of your city' : '';
    case 'role':
      return f.role ? '' : 'Choose what brings you here';
    case 'gender':
      return f.gender ? '' : 'Choose a preference (you can change it later)';
    case 'agreed':
      return f.agreed ? '' : 'Tick the box to agree before creating your account';
    default:
      return '';
  }
}

export default function SignUpScreen({ navigation }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const finished = useRef(false);
  const scrollRef = useRef(null);
  const refs = {
    email: useRef(null),
    password: useRef(null),
    confirm: useRef(null),
    cityOther: useRef(null),
  };

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const touch = (key) => () => setTouched((t) => ({ ...t, [key]: true }));
  // Text fields: flag on leaving only if something was typed; empty ones are
  // flagged when you press Next (don't scold before the user has tried).
  const blur = (key) => () => String(form[key]).trim() && touch(key)();
  const err = (key) => (touched[key] ? fieldError(key, form) : '');
  const hasData = Object.keys(EMPTY).some((k) => form[k] !== EMPTY[k]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [step]);

  // Back = previous step. Leaving the screen with typed data asks first.
  useEffect(
    () =>
      navigation.addListener('beforeRemove', (e) => {
        if (finished.current) return;
        const isBack = ['GO_BACK', 'POP'].includes(e.data.action.type);
        if (isBack && step > 0) {
          e.preventDefault();
          setStep(step - 1);
          return;
        }
        if (!hasData) return;
        e.preventDefault();
        confirmDiscard({
          title: 'Leave sign-up?',
          message: "What you've entered so far will be lost.",
          cancelText: 'Keep editing',
          confirmText: 'Leave',
          onConfirm: () => navigation.dispatch(e.data.action),
        });
      }),
    [navigation, step, hasData]
  );

  const stepIsValid = () => {
    const fields = STEP_FIELDS[step];
    setTouched((t) => ({ ...t, ...Object.fromEntries(fields.map((k) => [k, true])) }));
    const ok = fields.every((k) => !fieldError(k, form));
    if (!ok) AccessibilityInfo.announceForAccessibility?.('Some answers need fixing. Check the messages under each field.');
    return ok;
  };

  const onNext = async () => {
    if (!stepIsValid()) return;
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      return;
    }
    setLoading(true);
    await fakeRequest(); // TODO: send `form` to the sign-up API
    setLoading(false);
    finished.current = true;
    notify(
      'Account created',
      `Welcome to RoommateIQ, ${form.name.trim().split(' ')[0]}! Next up: a 2-minute compatibility quiz.`
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView ref={scrollRef} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ScreenHeader
            symbol="key-variant"
            title="Create account"
            subtitle={
              [
                'Start with the basics you’ll log in with.',
                'This helps us show rooms and people near you.',
                'Last step. You can change these later.',
              ][step]
            }
            onBack={() => navigation.goBack()}
            backLabel={step > 0 ? 'Back to previous step' : 'Go back'}
          />
          <StepProgress step={step} steps={STEPS} />

          {step === 0 && (
            <View style={styles.group}>
              <TextField
                label="Full name"
                icon="person-outline"
                placeholder="e.g. Ayesha Khan"
                autoCapitalize="words"
                autoComplete="name"
                returnKeyType="next"
                submitBehavior="submit"
                onSubmitEditing={() => refs.email.current?.focus()}
                value={form.name}
                onChangeText={set('name')}
                onBlur={blur('name')}
                error={err('name')}
              />
              <TextField
                ref={refs.email}
                label="Email"
                icon="mail-outline"
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                returnKeyType="next"
                submitBehavior="submit"
                onSubmitEditing={() => refs.password.current?.focus()}
                value={form.email}
                onChangeText={set('email')}
                onBlur={blur('email')}
                error={err('email')}
                valid={touched.email && isEmail(form.email)}
              />
              <View>
                <TextField
                  ref={refs.password}
                  label="Password"
                  icon="lock-closed-outline"
                  placeholder="Create a password"
                  secure
                  autoComplete="new-password"
                  textContentType="newPassword"
                  returnKeyType="next"
                  submitBehavior="submit"
                  onSubmitEditing={() => refs.confirm.current?.focus()}
                  value={form.password}
                  onChangeText={set('password')}
                  onBlur={blur('password')}
                  error={err('password')}
                  valid={isStrongPassword(form.password)}
                />
                <PasswordChecklist password={form.password} />
              </View>
              <TextField
                ref={refs.confirm}
                label="Confirm password"
                icon="lock-closed-outline"
                placeholder="Type it again"
                secure
                autoComplete="new-password"
                returnKeyType="next"
                onSubmitEditing={onNext}
                value={form.confirm}
                onChangeText={set('confirm')}
                onBlur={blur('confirm')}
                error={err('confirm')}
                valid={!!form.confirm && form.confirm === form.password}
              />
            </View>
          )}

          {step === 1 && (
            <View style={styles.group}>
              <TextField
                label="University or workplace"
                icon="school-outline"
                placeholder="e.g. FAST NUCES"
                autoCapitalize="words"
                returnKeyType="done"
                value={form.institution}
                onChangeText={set('institution')}
                onBlur={blur('institution')}
                error={err('institution')}
              />
              <OptionChips
                label="City"
                options={CITIES}
                value={form.city}
                onChange={(v) => {
                  set('city')(v);
                  touch('city')();
                  if (v === 'Other') setTimeout(() => refs.cityOther.current?.focus(), 50);
                }}
                error={err('city')}
              />
              {form.city === 'Other' && (
                <TextField
                  ref={refs.cityOther}
                  label="Your city"
                  icon="location-outline"
                  placeholder="e.g. Multan"
                  autoCapitalize="words"
                  returnKeyType="next"
                  onSubmitEditing={onNext}
                  value={form.cityOther}
                  onChangeText={set('cityOther')}
                  onBlur={blur('cityOther')}
                  error={err('cityOther')}
                />
              )}
            </View>
          )}

          {step === 2 && (
            <View style={styles.group}>
              <OptionChips
                label="What brings you here?"
                options={ROLES}
                value={form.role}
                onChange={(v) => {
                  set('role')(v);
                  touch('role')();
                }}
                error={err('role')}
              />
              <OptionChips
                label="Roommate gender preference"
                options={GENDER_PREFS}
                value={form.gender}
                onChange={(v) => {
                  set('gender')(v);
                  touch('gender')();
                }}
                error={err('gender')}
              />

              <View>
                <Pressable
                  onPress={() => {
                    set('agreed')(!form.agreed);
                    touch('agreed')();
                  }}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: form.agreed }}
                  accessibilityLabel="I agree to the Terms of Service and Privacy Policy"
                  style={styles.termsRow}
                >
                  <View style={[styles.checkbox, form.agreed && styles.checkboxOn]}>
                    {form.agreed && <Ionicons name="checkmark" size={18} color={COLORS.white} />}
                  </View>
                  <Text style={styles.termsText}>I agree to the Terms of Service and Privacy Policy</Text>
                </Pressable>
                <View style={styles.termsLinks}>
                  <TextLink
                    title="Read Terms"
                    onPress={() => navigation.navigate('Legal', { doc: 'terms' })}
                  />
                  <TextLink
                    title="Read Privacy Policy"
                    onPress={() => navigation.navigate('Legal', { doc: 'privacy' })}
                  />
                </View>
                <ErrorText>{err('agreed')}</ErrorText>
              </View>
            </View>
          )}

          <AuthButton
            title={step < STEPS.length - 1 ? 'Next' : 'Create account'}
            icon={step < STEPS.length - 1 ? 'arrow-right' : 'key-variant'}
            variant="primary"
            loading={loading}
            onPress={onNext}
          />

          {step === 0 && (
            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account?</Text>
              <TextLink title="Log in" onPress={() => navigation.replace('EmailLogin')} />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Each rule ticks green as it's met: icon + text, never colour alone.
function PasswordChecklist({ password }) {
  return (
    <View style={styles.checklist}>
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(password);
        return (
          <View
            key={rule.id}
            style={styles.ruleRow}
            accessible
            accessibilityLabel={`${rule.label}: ${met ? 'done' : 'not yet'}`}
          >
            <Ionicons
              name={met ? 'checkmark-circle' : 'ellipse-outline'}
              size={18}
              color={met ? COLORS.success : COLORS.muted}
            />
            <Text style={[styles.ruleText, met && styles.ruleMet]}>{rule.label}</Text>
          </View>
        );
      })}
    </View>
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
  group: {
    gap: 20,
    marginBottom: 28,
  },
  checklist: {
    marginTop: 8,
    gap: 4,
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ruleText: {
    fontSize: 14,
    color: COLORS.muted,
  },
  ruleMet: {
    color: COLORS.success,
    fontWeight: '600',
  },
  termsRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: COLORS.muted,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkboxOn: {
    backgroundColor: COLORS.deepBurgundy,
    borderColor: COLORS.deepBurgundy,
  },
  termsText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 21,
    color: COLORS.charcoal,
  },
  termsLinks: {
    flexDirection: 'row',
    gap: 20,
    marginLeft: 38,
  },
  footer: {
    marginTop: 20,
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
