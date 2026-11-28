import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../../constants/colors';
import KeyCard from '../../homeowner/components/KeyCard';
import { keyNumber } from '../../homeowner/components/KeysSection';

// "Your keys" for a room seeker: a Roommate ID (who you are) and a room key.
// The room key only turns on once you've moved in, so until then it shows
// locked and says why (visibility of system status, no dead ends).
// Same card as the homeowner side: tilt the phone, drag to spin, tap to flip.
export default function RoommateKeys({ name, email, who, place, verification, quizDone, saved, home }) {
  const { width: screen } = useWindowDimensions();
  const cardWidth = Math.min(screen - 48, 380);
  const [selected, setSelected] = useState('id');
  const flipRef = useRef(null);

  const pending = verification === 'pending';
  const cards = {
    id: {
      metal: 'cyan',
      badge: 'Roommate ID',
      badgeIcon: 'id-card-outline',
      status: pending ? 'Pending' : 'Not verified',
      statusDot: pending ? COLORS.deepBurgundy : COLORS.vermilion,
      title: name,
      subtitle: place ? `${who} · ${place}` : who,
      idLabel: 'Member ID',
      idValue: keyNumber(email || name),
      tile: { icon: pending ? 'time-outline' : 'shield-outline', label: pending ? 'Verification pending' : 'Not verified yet' },
      back: [
        { label: 'Verification', value: pending ? 'ID sent, being checked' : 'Not started' },
        { label: 'Compatibility quiz', value: quizDone ? 'Done' : 'Not taken' },
        { label: 'Saved', value: `${saved} room${saved === 1 ? '' : 's'} or people` },
      ],
    },
    room: home ? {
      metal: 'silver',
      badge: 'Room key',
      badgeIcon: 'key-outline',
      status: 'Active',
      statusDot: COLORS.deepBurgundy,
      title: home.title,
      subtitle: home.area,
      idLabel: 'Room key number',
      idValue: keyNumber(`${home.id}-${email || name}`),
      tile: { icon: 'home-outline', label: 'You live here' },
      back: [
        { label: 'Owner', value: home.owner },
        { label: 'Rent', value: `${home.rent.toLocaleString()} PKR / month` },
        { label: 'Move-in', value: home.availableFrom },
      ],
    } : {
      metal: 'silver',
      badge: 'Room key',
      badgeIcon: 'key-outline',
      status: 'Not moved in',
      statusDot: COLORS.vermilion,
      title: 'No room yet',
      subtitle: 'Your key appears when you move in',
      idLabel: 'Room key number',
      idValue: '•••• ••••',
      tile: { icon: 'lock-closed-outline', label: 'Locked until you move in' },
      back: [
        { label: '1. Find a room', value: 'Search tab' },
        { label: '2. Agree with the owner', value: 'In Messages' },
        { label: '3. Move in', value: 'Key turns on' },
      ],
    },
  };
  const options = [
    { id: 'id', label: 'Roommate ID', icon: 'id-card-outline' },
    { id: 'room', label: 'Room key', icon: home ? 'key-outline' : 'lock-closed-outline' },
  ];

  return (
    <View style={styles.wrap}>
      <Text style={styles.title} accessibilityRole="header">
        Your keys
      </Text>
      <Text style={styles.intro}>Your Roommate ID shows owners who you are. Your room key turns on once you move in.</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} accessibilityRole="radiogroup">
        {options.map((o) => {
          const on = o.id === selected;
          return (
            <Pressable
              key={o.id}
              onPress={() => setSelected(o.id)}
              style={({ pressed }) => [styles.chip, on && styles.chipOn, pressed && styles.pressed]}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={o.label}
            >
              <Ionicons name={on ? 'checkmark' : o.icon} size={15} color={on ? COLORS.deepBurgundy : COLORS.charcoal} />
              <Text style={[styles.chipText, on && styles.chipTextOn]}>{o.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.stage}>
        <KeyCard key={selected} width={cardWidth} flipRef={flipRef} {...cards[selected]} />
      </View>

      <View style={styles.controls}>
        <Ionicons name="phone-portrait-outline" size={16} color={COLORS.muted} />
        <Text style={styles.hint}>Tilt your phone or drag to spin. Tap to flip.</Text>
        <Pressable
          onPress={() => flipRef.current?.()}
          style={({ pressed }) => [styles.flip, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Flip card to see the other side"
        >
          <Ionicons name="sync-outline" size={16} color={COLORS.deepBurgundy} />
          <Text style={styles.flipText}>Flip</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 20 },
  pressed: { opacity: 0.7 },
  title: { fontSize: 13, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', color: COLORS.deepBurgundy },
  intro: { fontSize: 13, lineHeight: 19, color: COLORS.muted, marginTop: 4 },
  chips: { gap: 8, paddingVertical: 12 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: COLORS.ashGrey,
  },
  chipOn: { backgroundColor: COLORS.ashGrey, borderColor: COLORS.deepBurgundy },
  chipText: { fontSize: 14, color: COLORS.charcoal },
  chipTextOn: { fontWeight: '700' },
  stage: { alignItems: 'center', paddingVertical: 6 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
  hint: { flex: 1, fontSize: 13, color: COLORS.muted },
  flip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: COLORS.deepBurgundy,
  },
  flipText: { fontSize: 14, fontWeight: '700', color: COLORS.deepBurgundy },
});
