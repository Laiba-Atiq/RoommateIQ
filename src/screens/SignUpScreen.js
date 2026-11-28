import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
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
import ErrorText from '../components/ErrorText';
import InfoNote from '../components/InfoNote';
import KeyBuilder from '../components/KeyBuilder';
import OptionChips from '../components/OptionChips';
import ScreenHeader from '../components/ScreenHeader';
import StepProgress from '../components/StepProgress';
import TextField from '../components/TextField';
import TextLink from '../components/TextLink';
import { confirmDiscard, notify } from '../utils/notify';
import { PASSWORD_RULES, emailError, fakeRequest, isEmail, isStrongPassword, newPasswordError } from '../utils/validation';

// Create account: "set up your door". Common to everyone. Homeowners and
// room-seekers pick their role AFTER this, so nothing here is role-specific.
// Frontend only: the request is simulated.
//
//  1. Your name    -> the door scene: name engraved on the nameplate as you type
//  2. Your key     -> plain form: email + password + terms; a Soft Cyan key
//                     forms piece by piece as each entry is done (KeyBuilder)
//  3. About you    -> plain form, OPTIONAL: city, student / professional, where,
//                     gender
//  Finish          -> the door comes back with your name (and city · role) and
//                     opens; next comes "Find a room / Rent out a room"
//
// HCI notes
//  - Same door as Welcome and Log in (consistency, real-world metaphor), and
//    every answer visibly changes it (Norman: feedback, visibility).
//  - One small group of questions per step, "Step x of 3" always shown
//    (simplify task structure, 7±2, visibility of system status).
//  - Optional step says so and has "Skip for now" (user control and freedom).
//  - Password: one field with show/hide and a live rule checklist instead of a
//    "confirm password" box (error prevention without extra effort).
//  - City / occupation / gender are picked, not typed (recognition, constraints).
//  - Back keeps everything typed; leaving with data asks first (forgiveness).
//  - Terms box starts unticked and both documents are readable before agreeing
//    (ethical design: informed consent).
//  - While typing, the scene zooms in on the plate or padlock so it stays
//    visible above the keyboard.

const STEPS = ['Your name', 'Your key', 'About you'];
const CITIES = ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Other'];
const OCCUPATIONS = ['Student', 'Working professional', 'Other'];
const GENDERS = ['Female', 'Male', 'Prefer not to say'];

const HEADINGS = [
  ['Put your name on the door', 'This is how people on RoommateIQ will see you.'],
  ['Now make your key', 'You’ll use these to log in.'],
  ['A little about you', 'Helps people near you find you.'],
];

const REQUIRED = [['name'], ['email', 'password', 'agreed'], []];

const EMPTY = {
  name: '',
  email: '',
  password: '',
  agreed: false,
  city: '',
  cityOther: '',
  occupation: '',
  place: '',
  gender: '',
};

function fieldError(key, f) {
  switch (key) {
    case 'name':
      return f.name.trim().length < 2 ? 'Enter your full name' : '';
    case 'email':
      return emailError(f.email);
    case 'password':
      return newPasswordError(f.password);
    case 'agreed':
      return f.agreed ? '' : 'Tick the box to agree before continuing';
    default:
      return '';
  }
}

const titleCase = (v) => v.replace(/\s+/g, ' ').replace(/(^|\s)\S/g, (c) => c.toUpperCase());

export default function SignUpScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [doorOpen, setDoorOpen] = useState(false);
  const [rattle, setRattle] = useState(0);
  const [focused, setFocused] = useState(null);
  const [finishing, setFinishing] = useState(false); // door shown again for the final opening
  const finished = useRef(false);
  const scrollRef = useRef(null);
  const passwordRef = useRef(null);

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const touch = (key) => setTouched((t) => ({ ...t, [key]: true }));
  const err = (key) => (touched[key] ? fieldError(key, form) : '');
  const hasData = Object.keys(EMPTY).some((k) => form[k] !== EMPTY[k]);

  // Text fields: flag on leaving only if something was typed
  const onFocus = (key) => () => setFocused(key);
  const onBlur = (key) => () => {
    setFocused((f) => (f === key ? null : f));
    if (String(form[key]).trim()) touch(key);
  };

  // Closing the keyboard (e.g. Android back) leaves the field focused; blur it
  useEffect(() => {
    const sub = Keyboard.addListener('keyboardDidHide', () => TextInput.State.currentlyFocusedInput?.()?.blur?.());
    return () => sub.remove();
  }, []);

  const compact = focused !== null && !doorOpen;
  // A field that disappears with its step doesn't fire blur, so reset here
  useEffect(() => setFocused(null), [step]);
  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: !compact });
  }, [compact, step]);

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

  const finish = async () => {
    setLoading(true);
    await fakeRequest(); // TODO: send `form` to the sign-up API
    setLoading(false);
    Keyboard.dismiss();
    setFocused(null);
    finished.current = true;
    setFinishing(true); // bring the door back, closed, with the name on it
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    setTimeout(() => setDoorOpen(true), 500);
  };

  const onNext = () => {
    const fields = REQUIRED[step];
    setTouched((t) => ({ ...t, ...Object.fromEntries(fields.map((k) => [k, true])) }));
    if (!fields.every((k) => !fieldError(k, form))) {
      setRattle((n) => n + 1);
      AccessibilityInfo.announceForAccessibility?.('Some answers need fixing. Check the messages under each field.');
      return;
    }
    if (step < STEPS.length - 1) setStep(step + 1);
    else finish();
  };

  const onOpened = () =>
    notify(
      `Welcome, ${titleCase(form.name.trim()).split(' ')[0]}!`,
      'Your door is ready. Next: tell us whether you want to find a room or rent one out.'
    );

  // What the door shows
  const city = form.city === 'Other' ? titleCase(form.cityOther.trim()) : form.city;
  const occ = form.occupation === 'Working professional' ? 'Professional' : form.occupation === 'Other' ? '' : form.occupation;
  const subtitle = [city, occ].filter(Boolean).join(' · ');
  const showDoor = step === 0 || finishing;
  const symbol = 'account-outline';
  const keyArt =
    step === 1 ? (
      <KeyBuilder
        bow={isEmail(form.email)}
        shaft={form.password.length >= 8}
        teeth={/\d/.test(form.password)}
        ready={form.agreed}
      />
    ) : null;

  const compactH = Math.round(Math.max(150, Math.min(sceneHeightFor(width) * 0.66, height * 0.24)));
  const [heading, sub] = HEADINGS[step];
  const placeLabel =
    form.occupation === 'Student' ? 'University' : form.occupation === 'Working professional' ? 'Workplace' : 'University or workplace';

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
          {showDoor ? (
            <DoorScene
              width={width}
              compactHeight={compactH}
              compact={compact}
              name={titleCase(form.name.trim())}
              subtitle={finishing ? subtitle : ''}
              open={doorOpen}
              rattle={rattle}
              onOpened={onOpened}
            />
          ) : (
            <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
              <ScreenHeader
                symbol={symbol}
                art={keyArt}
                title={heading}
                subtitle={sub}
                onBack={() => navigation.goBack()}
                backLabel="Back to previous step"
              />
            </View>
          )}

          <View style={[styles.card, { paddingBottom: 20 + insets.bottom }]}>
            <StepProgress step={step} steps={STEPS} />
            {showDoor && (
              <>
                <Text style={styles.title} accessibilityRole="header">
                  {heading}
                </Text>
                {!compact && <Text style={styles.subtitle}>{sub}</Text>}
              </>
            )}

            {step === 0 && (
              <View style={styles.form}>
                <TextField
                  label="Full name"
                  icon="person-outline"
                  placeholder="e.g. Ayesha Khan"
                  autoCapitalize="words"
                  autoComplete="name"
                  returnKeyType="next"
                  onSubmitEditing={onNext}
                  maxLength={40}
                  value={form.name}
                  onChangeText={set('name')}
                  onFocus={onFocus('name')}
                  onBlur={onBlur('name')}
                  error={err('name')}
                />
              </View>
            )}

            {step === 1 && (
              <View style={styles.form}>
                <TextField
                  label="Email"
                  icon="mail-outline"
                  placeholder="you@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  returnKeyType="next"
                  submitBehavior="submit"
                  onSubmitEditing={() => passwordRef.current?.focus()}
                  value={form.email}
                  onChangeText={set('email')}
                  onFocus={onFocus('email')}
                  onBlur={onBlur('email')}
                  error={err('email')}
                  valid={touched.email && isEmail(form.email)}
                />
                <View>
                  <TextField
                    ref={passwordRef}
                    label="Password"
                    icon="lock-closed-outline"
                    placeholder="Create a password"
                    secure
                    autoComplete="new-password"
                    textContentType="newPassword"
                    returnKeyType="done"
                    value={form.password}
                    onChangeText={set('password')}
                    onFocus={onFocus('password')}
                    onBlur={onBlur('password')}
                    error={err('password')}
                    valid={isStrongPassword(form.password)}
                  />
                  <PasswordChecklist password={form.password} />
                </View>

                <View>
                  <Pressable
                    onPress={() => {
                      set('agreed')(!form.agreed);
                      touch('agreed');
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
                    <TextLink title="Read Terms" onPress={() => navigation.navigate('Legal', { doc: 'terms' })} />
                    <TextLink title="Read Privacy Policy" onPress={() => navigation.navigate('Legal', { doc: 'privacy' })} />
                  </View>
                  <ErrorText>{err('agreed')}</ErrorText>
                </View>
              </View>
            )}

            {step === 2 && (
              <View style={styles.form}>
                <OptionChips label="City" options={CITIES} value={form.city} onChange={set('city')} />
                {form.city === 'Other' && (
                  <TextField
                    label="Your city"
                    icon="location-outline"
                    placeholder="e.g. Multan"
                    autoCapitalize="words"
                    value={form.cityOther}
                    onChangeText={set('cityOther')}
                    onFocus={onFocus('cityOther')}
                    onBlur={onBlur('cityOther')}
                  />
                )}
                <OptionChips label="I'm a…" options={OCCUPATIONS} value={form.occupation} onChange={set('occupation')} />
                {!!form.occupation && (
                  <TextField
                    label={placeLabel}
                    icon={form.occupation === 'Student' ? 'school-outline' : 'briefcase-outline'}
                    placeholder={form.occupation === 'Student' ? 'e.g. FAST NUCES' : 'e.g. Systems Ltd'}
                    autoCapitalize="words"
                    value={form.place}
                    onChangeText={set('place')}
                    onFocus={onFocus('place')}
                    onBlur={onBlur('place')}
                  />
                )}
                <View>
                  <OptionChips label="Gender" options={GENDERS} value={form.gender} onChange={set('gender')} />
                  <Text style={styles.note}>Only used for matching, for example women-only homes.</Text>
                </View>
                <InfoNote icon="time-outline">Everything on this step is optional. You can add or change it later in your profile.</InfoNote>
              </View>
            )}

            <AuthButton
              title={step < STEPS.length - 1 ? 'Next' : 'Open my door'}
              icon={step < STEPS.length - 1 ? 'arrow-right' : 'door-open'}
              variant="primary"
              loading={loading}
              onPress={onNext}
            />

            {step === 2 && (
              <View style={styles.center}>
                <TextLink title="Skip for now" onPress={finish} accessibilityHint="Creates your account without these details" />
              </View>
            )}

            {step === 0 && (
              <View style={styles.footer}>
                <Text style={styles.footerText}>Already have an account?</Text>
                <TextLink title="Log in" onPress={() => navigation.replace('EmailLogin')} />
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {showDoor && (
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel={step > 0 ? 'Back to previous step' : 'Go back'}
          style={({ pressed }) => [styles.back, { top: insets.top + 8 }, pressed && styles.pressed]}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.charcoal} />
        </Pressable>
      )}
    </View>
  );
}

// Each rule ticks green as it's met: icon + text, never colour alone.
function PasswordChecklist({ password }) {
  return (
    <View style={styles.checklist}>
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(password);
        return (
          <View key={rule.id} style={styles.ruleRow} accessible accessibilityLabel={`${rule.label}: ${met ? 'done' : 'not yet'}`}>
            <Ionicons name={met ? 'checkmark-circle' : 'ellipse-outline'} size={18} color={met ? COLORS.success : COLORS.muted} />
            <Text style={[styles.ruleText, met && styles.ruleMet]}>{rule.label}</Text>
          </View>
        );
      })}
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
  header: {
    paddingHorizontal: 24,
    marginBottom: -8,
  },
  card: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 8,
    backgroundColor: COLORS.offWhite,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.charcoal,
    marginTop: -8,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 15,
    lineHeight: 21,
    color: COLORS.muted,
  },
  form: {
    gap: 16,
    marginTop: 16,
    marginBottom: 20,
  },
  note: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.muted,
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
  center: {
    alignItems: 'center',
    marginTop: 8,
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
