import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';

import COLORS from '../constants/colors';
import { QUIZ } from '../constants/quiz';
import AuthButton from '../components/AuthButton';
import ErrorText from '../components/ErrorText';
import InfoNote from '../components/InfoNote';
import OptionCard from '../components/OptionCard';
import RoomScene from '../components/RoomScene';
import ScreenHeader from '../components/ScreenHeader';
import StepProgress from '../components/StepProgress';
import TextField from '../components/TextField';
import TextLink from '../components/TextLink';
import { resetTo } from '../navigation/navigationRef';
import { saveSeekerProfile } from '../services/seekerProfile';

// "Find a room" setup, shown once after sign-up / first time choosing it:
//   1. Category      who you are (student / working / between jobs / other)
//   2. Verification  ID card photo for students and workers; nothing needed for
//                    the others, and everyone can "Verify later"
//   3. Quiz          7 one-tap questions (src/constants/quiz.js); your answers furnish a
//                    room picture as you go (RoomScene)
//   Done             summary, then the roommate app
//
// HCI notes
//  - Three short stages with "Step x of 3"; the quiz shows "Question x of 7" and
//    advances on tap, with Back always available (user control, forgiving).
//  - Big option cards, one question per screen (Fitts' law, 7±2, no typing).
//  - Verification is optional and explains why, who sees the ID, and what happens
//    if you skip (ethical design: informed consent, no dark patterns). People
//    without a student/work ID have a path that doesn't penalise them.
//  - Plain wording and a time estimate ("about a minute") so it doesn't irritate.

const STAGES = ['About you', 'Verify', 'Quiz'];

const CATEGORIES = [
  { key: 'student', icon: 'school-outline', label: 'Student', doc: 'student ID card', place: 'University', hint: 'e.g. FAST NUCES' },
  { key: 'working', icon: 'briefcase-outline', label: 'Working professional', doc: 'employee ID or work card', place: 'Workplace', hint: 'e.g. Systems Ltd' },
  { key: 'other', icon: 'ellipsis-horizontal-circle-outline', label: 'Other', doc: null },
];

export default function SeekerSetupScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [stage, setStage] = useState(0); // 0 category · 1 verify · 2 quiz · 3 done
  const [category, setCategory] = useState('');
  const [place, setPlace] = useState('');
  const [photo, setPhoto] = useState('');
  const [otherText, setOtherText] = useState('');
  const [skipped, setSkipped] = useState(false);
  const [q, setQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});
  const finished = useRef(false);
  const advancing = useRef(false);

  const cat = CATEGORIES.find((c) => c.key === category);
  // "Other" has nothing to verify, so it skips that stage
  const stages = cat && !cat.doc ? ['About you', 'Quiz'] : STAGES;

  const back = () => {
    if (stage === 3) setStage(2);
    else if (stage === 2 && q > 0) setQ(q - 1);
    else if (stage === 2 && cat && !cat.doc) setStage(0);
    else if (stage > 0) setStage(stage - 1);
    else navigation.goBack();
  };

  // Android back / swipe-back steps back inside the setup first
  useEffect(
    () =>
      navigation.addListener('beforeRemove', (e) => {
        if (finished.current || (stage === 0)) return;
        e.preventDefault();
        back();
      }),
    [navigation, stage, q] // eslint-disable-line react-hooks/exhaustive-deps
  );

  // ---- stage 0
  const nextFromCategory = () => {
    if (!category) return setErrors({ category: 'Choose the option that fits you best' });
    if (!cat.doc && !otherText.trim()) return setErrors({ other: 'Tell us a little about you' });
    setErrors({});
    setStage(cat.doc ? 1 : 2);
  };

  // ---- stage 1
  const pick = async (useCamera) => {
    try {
      if (useCamera) {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          return setErrors({ photo: 'Camera access is off. Choose from your gallery, or allow the camera in your phone settings.' });
        }
      }
      const open = useCamera ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync;
      const res = await open({ mediaTypes: ['images'], quality: 0.6 });
      if (!res.canceled) {
        setPhoto(res.assets[0].uri);
        setSkipped(false);
        setErrors({});
      }
    } catch {
      setErrors({ photo: "Couldn't open that. Try the other option." });
    }
  };

  const nextFromVerify = () => {
    if (cat.doc) {
      const e = {};
      if (!place.trim()) e.place = `Enter your ${cat.place.toLowerCase()}`;
      if (!photo) e.photo = `Add a photo of your ${cat.doc}, or choose "Verify later".`;
      setErrors(e);
      if (Object.keys(e).length) return;
    }
    setErrors({});
    setStage(2);
  };

  const verifyLater = () => {
    setSkipped(true);
    setErrors({});
    setStage(2);
  };

  // ---- stage 2
  const answer = (id, value) => {
    if (advancing.current) return;
    setAnswers((a) => ({ ...a, [id]: value }));
    advancing.current = true;
    setTimeout(() => {
      advancing.current = false;
      if (q < QUIZ.length - 1) setQ(q + 1);
      else setStage(3);
    }, 250);
  };

  // ---- done
  const status = photo
    ? { icon: 'time-outline', text: `${cat.doc[0].toUpperCase() + cat.doc.slice(1)} sent for review. You'll get a Verified badge once it's checked.` }
    : cat?.doc
      ? { icon: 'shield-outline', text: 'Not verified yet. Add your ID later from your profile to earn a Verified badge.' }
      : { icon: 'shield-checkmark-outline', text: 'No document needed. You can still add one later to earn a Verified badge.' };

  const finish = () => {
    finished.current = true;
    saveSeekerProfile({
      category,
      place: place.trim(),
      otherText: otherText.trim(),
      idPhoto: photo,
      verification: photo ? 'pending' : 'none',
      answers,
    });
    resetTo('RoommateApp');
  };

  const question = QUIZ[q];

  // Back button floating over the full-width room picture
  const floatBack = (label) => (
    <Pressable
      onPress={back}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[styles.floatBack, { top: insets.top + 8 }]}
    >
      <Ionicons name="arrow-back" size={24} color={COLORS.charcoal} />
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.safe} edges={stage >= 2 ? ['bottom'] : ['top', 'bottom']}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={stage >= 2 ? styles.contentFull : styles.content} keyboardShouldPersistTaps="handled">
        {stage === 0 && (
          <>
            <ScreenHeader symbol="account-outline" title="Tell us about you" onBack={back} />
            <StepProgress step={0} steps={stages} />
            <View style={styles.group} accessibilityRole="radiogroup">
              {CATEGORIES.map((c) => (
                <OptionCard
                  key={c.key}
                  icon={c.icon}
                  label={c.label}
                  sub={c.sub}
                  selected={category === c.key}
                  onPress={() => {
                    setCategory(c.key);
                    setErrors({});
                  }}
                />
              ))}
              {category === 'other' && (
                <TextField
                  label="In your own words"
                  placeholder="e.g. Looking for work, freelancer"
                  maxLength={40}
                  autoFocus
                  value={otherText}
                  onChangeText={(v) => {
                    setOtherText(v);
                    setErrors((e) => ({ ...e, other: '' }));
                  }}
                  error={errors.other}
                />
              )}
              <ErrorText>{errors.category}</ErrorText>
            </View>
            <AuthButton title="Next" icon="arrow-right" variant="primary" onPress={nextFromCategory} />
          </>
        )}

        {stage === 1 && cat && (
          <>
            <ScreenHeader
              symbol="shield-account-outline"
              title={cat.key === 'student' ? 'Verify your student status' : 'Verify your employment'}
              onBack={back}
            />
            <StepProgress step={1} steps={STAGES} />

            {cat.doc ? (
              <View style={styles.group}>
                <TextField
                  label={cat.place}
                  icon={cat.key === 'student' ? 'school-outline' : 'briefcase-outline'}
                  placeholder={cat.hint}
                  autoCapitalize="words"
                  value={place}
                  onChangeText={(v) => {
                    setPlace(v);
                    setErrors((e) => ({ ...e, place: '' }));
                  }}
                  error={errors.place}
                />

                {photo ? (
                  <View style={styles.preview}>
                    <Image source={{ uri: photo }} style={styles.thumb} contentFit="cover" accessibilityLabel="Your ID card photo" />
                    <View style={styles.previewText}>
                      <Text style={styles.ok}>
                        <Ionicons name="checkmark-circle" size={16} color={COLORS.success} /> Photo added
                      </Text>
                      <TextLink title="Change photo" onPress={() => setPhoto('')} />
                    </View>
                  </View>
                ) : (
                  <>
                    <Pressable
                      onPress={() => pick(false)}
                      accessibilityRole="button"
                      accessibilityLabel={`Add a photo of your ${cat.doc}`}
                      style={({ pressed }) => [styles.drop, pressed && styles.dropPressed]}
                    >
                      <MaterialCommunityIcons name="card-account-details-outline" size={44} color={COLORS.deepBurgundy} />
                      <Text style={styles.dropTitle}>Add a photo of your {cat.doc}</Text>
                      <Text style={styles.dropSub}>Tap to choose from your gallery</Text>
                    </Pressable>
                    {Platform.OS !== 'web' && (
                      <View style={styles.center}>
                        <TextLink title="Take a photo instead" onPress={() => pick(true)} />
                      </View>
                    )}
                  </>
                )}
                <ErrorText>{errors.photo}</ErrorText>

                <InfoNote icon="lock-closed-outline">
                  Only used to verify you, never shown on your profile. Verified members get a badge.
                </InfoNote>
              </View>
            ) : (
              <View style={styles.group}>
                <InfoNote icon="shield-checkmark-outline">
                  No student or work ID needed. You can add a document later from your profile to earn a Verified badge.
                </InfoNote>
              </View>
            )}

            <AuthButton title="Continue" icon="arrow-right" variant="primary" onPress={nextFromVerify} />
            {cat.doc && (
              <View style={styles.center}>
                <TextLink title="Verify later" onPress={verifyLater} accessibilityHint="You can add your ID from your profile. You'll show as not verified until then." />
              </View>
            )}
          </>
        )}

        {stage === 2 && (
          <>
            <View>
              <RoomScene width={width} answers={answers} full />
              {floatBack('Previous question')}
            </View>
            <View style={styles.pad}>
              <Text style={styles.qCount}>
                Question {q + 1} of {QUIZ.length}
              </Text>
              <View
                style={styles.bar}
                accessible
                accessibilityRole="progressbar"
                accessibilityValue={{ min: 1, max: QUIZ.length, now: q + 1 }}
              >
                {QUIZ.map((x, i) => (
                  <View key={x.id} style={[styles.seg, i <= q && styles.segOn]} />
                ))}
              </View>
              <Text style={styles.qTitle} accessibilityRole="header">
                {question.title}
              </Text>
              <View style={styles.group} accessibilityRole="radiogroup">
                {question.options.map(([value, label, sub]) => (
                  <OptionCard key={value} label={label} sub={sub} selected={answers[question.id] === value} onPress={() => answer(question.id, value)} />
                ))}
              </View>
            </View>
          </>
        )}

        {stage === 3 && (
          <>
            <View>
              <RoomScene width={width} answers={answers} full />
              {floatBack('Back to the quiz')}
            </View>
            <View style={styles.pad}>
              <Text style={styles.qTitle} accessibilityRole="header">
                This is your home
              </Text>
              <View style={styles.group}>
                <InfoNote icon={status.icon}>{status.text}</InfoNote>
              </View>
              <AuthButton title="Start browsing rooms" icon="arrow-right" variant="primary" onPress={finish} />
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { padding: 24, paddingBottom: 40 },
  group: { gap: 12, marginBottom: 24 },
  flex: { flex: 1 },
  center: { alignItems: 'center', marginTop: 8 },
  label: { fontSize: 15, fontWeight: '600', color: COLORS.charcoal, marginTop: 4 },
  drop: { minHeight: 150, alignItems: 'center', justifyContent: 'center', gap: 6, padding: 20, borderRadius: 18, borderWidth: 2, borderStyle: 'dashed', borderColor: COLORS.disabled, backgroundColor: COLORS.white },
  dropPressed: { borderColor: COLORS.deepBurgundy, backgroundColor: COLORS.burgundyTint },
  dropTitle: { fontSize: 16, fontWeight: '700', color: COLORS.charcoal, textAlign: 'center', marginTop: 4 },
  dropSub: { fontSize: 14, color: COLORS.muted },
  preview: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, borderRadius: 16, borderWidth: 1.5, borderColor: COLORS.ashGrey, backgroundColor: COLORS.white },
  thumb: { width: 96, height: 64, borderRadius: 10, backgroundColor: COLORS.ashGrey },
  previewText: { flex: 1, gap: 2 },
  ok: { fontSize: 15, fontWeight: '600', color: COLORS.success },
  quizTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  backBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  qCount: { fontSize: 15, fontWeight: '600', color: COLORS.muted, marginBottom: 8 },
  bar: { flexDirection: 'row', gap: 5, marginBottom: 18 },
  seg: { flex: 1, height: 6, borderRadius: 3, backgroundColor: COLORS.ashGrey },
  segOn: { backgroundColor: COLORS.deepBurgundy },
  time: { fontSize: 14, color: COLORS.muted, marginBottom: 6 },
  contentFull: { paddingBottom: 40 },
  pad: { paddingHorizontal: 24 },
  floatBack: { position: 'absolute', left: 16, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.85)' },
  qTitle: { fontSize: 24, fontWeight: '700', color: COLORS.charcoal, marginBottom: 20 },
  summary: { marginTop: 4, fontSize: 15, color: COLORS.charcoal },
});
