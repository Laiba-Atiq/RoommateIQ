import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../constants/colors';
import ScreenHeader from '../../components/ScreenHeader';
import TextField from '../../components/TextField';
import OptionChips from '../../components/OptionChips';
import AuthButton from '../../components/AuthButton';
import PhotoPicker from '../../components/PhotoPicker';
import { useHomeownerStore } from './HomeownerStore';
import MultiChips from './components/MultiChips';
import AvailabilityField, { formatAvailability, todayKey } from './components/AvailabilityField';
import { AMENITIES, ROOM_TYPES } from './data/mockData';

// "List a new room" form. Sensible defaults are pre-filled; required fields
// are checked before publishing and each problem is explained under its field.
export default function AddRoomScreen({ navigation }) {
  const { addRoom } = useHomeownerStore();
  const [form, setForm] = useState({
    name: '',
    area: '',
    rent: '',
    type: ROOM_TYPES[0],
    beds: 1,
    availability: { mode: 'onwards', start: todayKey() },
    amenities: ['Wi-Fi'],
    description: '',
    rules: '',
    photos: [],
  });
  const [errors, setErrors] = useState({});
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Give the room a short title';
    if (!form.area.trim()) e.area = 'Enter the area and city';
    const rent = Number(form.rent.replace(/,/g, ''));
    if (!rent || rent <= 0) e.rent = 'Enter the monthly rent in PKR, e.g. 25000';
    if (!form.photos.length) e.photos = 'Add at least one photo of the room so roommates can see it';
    return e;
  };

  const onPublish = () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    const { availability, photos, ...fields } = form;
    const room = addRoom({
      ...fields,
      availability,
      photos: photos.map((p) => p.uri),
      photo: { uri: photos[0].uri }, // the first photo is the cover
      availableFrom: formatAvailability(availability),
      name: form.name.trim(),
      area: form.area.trim(),
      rent: Number(form.rent.replace(/,/g, '')),
    });
    // Step 2: documents. The room stays hidden until it's verified.
    navigation.replace('RoomVerification', { roomId: room.id, justAdded: true });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ScreenHeader
            title="List a new room"
            subtitle="Step 1 of 2: room details · * required"
            onBack={() => navigation.goBack()}
          />

          <Text style={styles.section}>Basics</Text>
          <View style={styles.group}>
            <TextField
              label="Room title *"
              icon="bed-outline"
              placeholder="e.g. Bright room near FAST"
              value={form.name}
              onChangeText={set('name')}
              error={errors.name}
            />
            <TextField
              label="Area and city *"
              icon="location-outline"
              placeholder="e.g. Johar Town, Lahore"
              value={form.area}
              onChangeText={set('area')}
              error={errors.area}
            />
            <TextField
              label="Monthly rent (PKR) *"
              icon="cash-outline"
              placeholder="e.g. 25000"
              keyboardType="number-pad"
              value={form.rent}
              onChangeText={set('rent')}
              error={errors.rent}
            />
            <OptionChips label="Room type" options={ROOM_TYPES} value={form.type} onChange={set('type')} />

            <View>
              <Text style={styles.label}>Number of beds</Text>
              <View style={styles.stepper}>
                <Pressable
                  onPress={() => set('beds')(Math.max(1, form.beds - 1))}
                  style={[styles.stepBtn, form.beds === 1 && styles.stepDisabled]}
                  disabled={form.beds === 1}
                  accessibilityLabel="Fewer beds"
                >
                  <Ionicons name="remove" size={22} color={COLORS.charcoal} />
                </Pressable>
                <Text style={styles.stepValue}>{form.beds}</Text>
                <Pressable
                  onPress={() => set('beds')(Math.min(8, form.beds + 1))}
                  style={styles.stepBtn}
                  accessibilityLabel="More beds"
                >
                  <Ionicons name="add" size={22} color={COLORS.charcoal} />
                </Pressable>
              </View>
            </View>

            <AvailabilityField
              label="Available from"
              value={form.availability}
              onChange={set('availability')}
            />
          </View>

          <Text style={styles.section}>Photos</Text>
          <View style={styles.group}>
            <PhotoPicker
              label="Room photos *"
              hint="Roommates see these. The first one is the cover, so make it your best."
              photos={form.photos}
              onChange={set('photos')}
              max={6}
              coverNote
              error={errors.photos}
            />
          </View>

          <Text style={styles.section}>Details</Text>
          <View style={styles.group}>
            <MultiChips
              label="Amenities"
              options={AMENITIES}
              values={form.amenities}
              onChange={set('amenities')}
            />
            <TextField
              label="Description"
              placeholder="What makes this room a good place to live?"
              value={form.description}
              onChangeText={set('description')}
            />
            <TextField
              label="House rules"
              placeholder="e.g. No smoking · Guests until 10 pm"
              value={form.rules}
              onChangeText={set('rules')}
            />
          </View>

          <AuthButton title="Save and continue to verification" variant="primary" onPress={onPublish} />
          <Pressable onPress={() => navigation.goBack()} style={styles.cancel} hitSlop={8}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  flex: { flex: 1 },
  content: { padding: 24, paddingBottom: 40 },
  section: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: COLORS.deepBurgundy,
    marginBottom: 12,
  },
  group: { gap: 16, marginBottom: 28 },
  label: { marginBottom: 8, fontSize: 14, fontWeight: '600', color: COLORS.charcoal },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  stepBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: COLORS.ashGrey,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDisabled: { opacity: 0.35 },
  stepValue: { fontSize: 20, fontWeight: '700', color: COLORS.charcoal, minWidth: 24, textAlign: 'center' },
  cancel: { alignSelf: 'center', marginTop: 16, padding: 8 },
  cancelText: { fontSize: 15, fontWeight: '600', color: COLORS.charcoal, opacity: 0.8 },
});
