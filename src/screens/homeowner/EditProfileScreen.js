import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../constants/colors';
import ScreenHeader from '../../components/ScreenHeader';
import TextField from '../../components/TextField';
import AuthButton from '../../components/AuthButton';
import { useAccount } from '../../services/accountStore';
import OptionChips from '../../components/OptionChips';
import { ageError } from '../../utils/validation';
import { showSnackbar } from '../../utils/feedback';
import ConfirmDialog from './components/ConfirmDialog';
import { Avatar } from './components/HomeParts';

const OWNER_FIELDS = ['name', 'phone', 'city', 'about'];
const SEEKER_FIELDS = ['name', 'phone', 'city', 'about', 'age', 'gender'];
const GENDERS = ['Female', 'Male', 'Prefer not to say'];

// Edit the public profile others see (tenants see an owner's, owners and roommates see a seeker's).
// Leaving with unsaved changes asks first.
export default function EditProfileScreen({ navigation }) {
  const { profile, updateProfile, isOwner } = useAccount();
  const FIELDS = isOwner ? OWNER_FIELDS : SEEKER_FIELDS;
  const [form, setForm] = useState(() => Object.fromEntries(FIELDS.map((k) => [k, profile[k] ?? ''])));
  const [errors, setErrors] = useState({});
  const [confirmLeave, setConfirmLeave] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const dirty = FIELDS.some((k) => form[k] !== (profile[k] ?? ''));

  const back = () => (dirty ? setConfirmLeave(true) : navigation.goBack());

  const onSave = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Enter your name';
    const digits = form.phone.replace(/\D/g, '');
    if (form.phone.trim() && !(digits.length === 11 && digits.startsWith('03'))) {
      e.phone = 'Use an 11-digit mobile number, e.g. 0300 1234567';
    }
    if (!isOwner && ageError(form.age)) e.age = ageError(form.age);
    setErrors(e);
    if (Object.keys(e).length) return;
    updateProfile({ ...form, name: form.name.trim(), city: form.city.trim(), about: form.about.trim() });
    showSnackbar('Profile saved');
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ScreenHeader title="Edit profile" subtitle={isOwner ? 'Tenants see your name, city and about' : 'Owners and roommates see your name, age and about'} onBack={back} />

          <View style={styles.avatarRow}>
            <Avatar name={form.name.trim() || profile.name} size={72} />
            <Text style={styles.avatarNote}>Profile photos are coming soon. Your initials are shown for now.</Text>
          </View>

          <View style={styles.group}>
            <TextField label="Full name *" icon="person-outline" value={form.name} onChangeText={set('name')} error={errors.name} />

            <View>
              <Text style={styles.label}>Email</Text>
              <View style={styles.readOnly}>
                <Ionicons name="mail-outline" size={20} color={COLORS.charcoal} style={styles.faint} />
                <Text style={styles.readOnlyText}>{profile.email}</Text>
                <Ionicons name="lock-closed" size={16} color={COLORS.charcoal} style={styles.faint} />
              </View>
              <Text style={styles.help}>Your login email can't be changed here.</Text>
            </View>

            <TextField
              label="Phone"
              icon="call-outline"
              keyboardType="phone-pad"
              placeholder="0300 1234567"
              value={form.phone}
              onChangeText={set('phone')}
              error={errors.phone}
            />
            <TextField label="City" icon="location-outline" placeholder="e.g. Lahore" value={form.city} onChangeText={set('city')} />
            {!isOwner && (
              <>
                <TextField
                  label="Age"
                  icon="calendar-outline"
                  keyboardType="number-pad"
                  maxLength={3}
                  placeholder="e.g. 24"
                  value={form.age}
                  onChangeText={(v) => set('age')(v.replace(/\D/g, ''))}
                  error={errors.age}
                />
                <OptionChips label="Gender" options={GENDERS} value={form.gender} onChange={set('gender')} />
              </>
            )}
            <TextField label="About you" placeholder={isOwner ? 'A line tenants will see on your profile' : 'A line others will see on your profile'} value={form.about} onChangeText={set('about')} />
          </View>

          <AuthButton title="Save changes" variant="primary" onPress={onSave} />
          <Pressable onPress={back} style={styles.cancel} hitSlop={8}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      <ConfirmDialog
        visible={confirmLeave}
        icon="alert-circle-outline"
        title="Discard changes?"
        message="Your edits haven't been saved."
        confirmLabel="Discard"
        onConfirm={() => {
          setConfirmLeave(false);
          navigation.goBack();
        }}
        onCancel={() => setConfirmLeave(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  flex: { flex: 1 },
  faint: { opacity: 0.5 },
  content: { padding: 24, paddingBottom: 40 },
  avatarRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  avatarNote: { flex: 1, fontSize: 13, color: COLORS.charcoal, opacity: 0.7 },
  group: { gap: 16, marginBottom: 28 },
  label: { marginBottom: 6, fontSize: 14, fontWeight: '600', color: COLORS.charcoal },
  readOnly: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(217, 217, 217, 0.45)',
  },
  readOnlyText: { flex: 1, fontSize: 15, color: COLORS.charcoal, opacity: 0.8 },
  help: { marginTop: 4, fontSize: 12, color: COLORS.charcoal, opacity: 0.6 },
  cancel: { alignSelf: 'center', marginTop: 16, padding: 8 },
  cancelText: { fontSize: 15, fontWeight: '600', color: COLORS.charcoal, opacity: 0.8 },
});
