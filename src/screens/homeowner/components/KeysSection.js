import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';

import COLORS from '../../../constants/colors';
import KeyCard from './KeyCard';
import { formatPKR, isListed } from '../data/mockData';

// Hides the middle of the CNIC until the owner chooses to show it
const maskCnic = (cnic = '') => cnic.replace(/^(\d{5})-(\d{7})-(\d)$/, '$1-•••••••-$3');

// Stable, readable key number for a room, e.g. "RIQ 4821 0071"
const roomKeyNumber = (id) => {
  let h = 2166136261; // FNV-1a, so similar ids still get very different numbers
  for (const ch of `roommateiq:${id}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const n = String(h % 100000000).padStart(8, '0');
  return `RIQ ${n.slice(0, 4)} ${n.slice(4)}`;
};

// "Your keys": the master key (you) and one key per room.
// Pick a key with the chips; the card tilts with the phone, drags to spin, taps to flip.
export default function KeysSection({ profile, rooms }) {
  const { width: screen } = useWindowDimensions();
  const cardWidth = Math.min(screen - 40, 380);
  const [selected, setSelected] = useState('master');
  const [showCnic, setShowCnic] = useState(false);
  const flipRef = useRef(null);
  const focused = useIsFocused();

  // Privacy: the full CNIC hides again whenever you leave the Account tab
  useEffect(() => {
    if (!focused) setShowCnic(false);
  }, [focused]);

  const verifiedRooms = rooms.filter(isListed).length;
  const room = rooms.find((r) => r.id === selected);
  const options = [{ id: 'master', label: 'Master key', icon: 'key' }, ...rooms.map((r) => ({ id: r.id, label: r.name, icon: isListed(r) ? 'bed-outline' : 'lock-closed-outline' }))];

  const card = room ? roomCard(room) : masterCard();

  function masterCard() {
    return {
      metal: 'burgundy',
      badge: 'Master key',
      badgeIcon: 'key',
      status: profile.verified.length ? 'Verified' : 'Not verified',
      statusDot: profile.verified.length ? COLORS.softCyan : COLORS.vermilion,
      title: profile.name,
      subtitle: `Homeowner · ${rooms.length} room${rooms.length === 1 ? '' : 's'}, ${verifiedRooms} verified`,
      idLabel: 'CNIC',
      idValue: showCnic ? profile.cnic : maskCnic(profile.cnic),
      tile: {
        icon: showCnic ? 'eye-off-outline' : 'eye-outline',
        label: showCnic ? 'Hide CNIC' : 'Show full CNIC',
        onPress: () => setShowCnic((s) => !s),
      },
      back: [
        { label: 'Member since', value: profile.memberSince },
        { label: 'Verified', value: profile.verified.join(' · ') || 'Not yet' },
        { label: 'Opens', value: `All ${rooms.length} rooms` },
      ],
      a11y: `Master key for ${profile.name}. CNIC ${showCnic ? profile.cnic : 'hidden'}.`,
    };
  }

  function roomCard(r) {
    const live = isListed(r);
    const v = r.verification ?? {};
    return {
      metal: 'silver',
      badge: 'Room key',
      badgeIcon: 'key-outline',
      status: live ? 'Active' : 'Inactive',
      statusDot: live ? COLORS.deepBurgundy : COLORS.vermilion,
      title: r.name,
      subtitle: `${r.type} · ${r.area}`,
      idLabel: 'Room key number',
      idValue: roomKeyNumber(r.id),
      tile: { icon: live ? 'finger-print-outline' : 'lock-closed-outline', label: live ? 'Active key' : 'Key locked until the room is verified' },
      back: [
        { label: 'Rent', value: `${formatPKR(r.rent)} / month` },
        { label: 'Beds', value: `${r.occupiedBeds} of ${r.beds} taken` },
        { label: live ? 'Verified on' : 'Verification', value: live ? v.verifiedOn ?? '—' : v.status ?? 'Not submitted' },
      ],
      a11y: `Room key for ${r.name}. ${live ? 'Active' : 'Inactive until verified'}.`,
    };
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Your keys</Text>
      <Text style={styles.intro}>
        Your master key covers every room. Each room gets its own key, which turns on once the room is verified.
      </Text>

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
              <Text style={[styles.chipText, on && styles.chipTextOn]} numberOfLines={1}>
                {o.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.stage} accessibilityLabel={card.a11y}>
        {/* key remounts the card so each key starts facing front with its intro */}
        <KeyCard key={selected} width={cardWidth} flipRef={flipRef} {...card} />
      </View>

      <View style={styles.controls}>
        <Ionicons name="phone-portrait-outline" size={16} color={COLORS.charcoal} style={styles.faint} />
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
  wrap: { marginTop: 26 },
  pressed: { opacity: 0.7 },
  faint: { opacity: 0.6 },
  title: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: COLORS.deepBurgundy,
  },
  intro: { fontSize: 13, lineHeight: 19, color: COLORS.charcoal, opacity: 0.75, marginTop: 4 },
  chips: { gap: 8, paddingVertical: 12 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 44,
    maxWidth: 200,
    paddingHorizontal: 14,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: COLORS.ashGrey,
  },
  chipOn: { backgroundColor: COLORS.ashGrey, borderColor: COLORS.deepBurgundy },
  chipText: { fontSize: 14, color: COLORS.charcoal, flexShrink: 1 },
  chipTextOn: { fontWeight: '700' },
  stage: { alignItems: 'center', paddingVertical: 6 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
  hint: { flex: 1, fontSize: 13, color: COLORS.charcoal, opacity: 0.7 },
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
