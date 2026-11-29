import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../constants/colors';

// The basics about you on the Account tab, the same for room seekers and homeowners:
// one short row of tiles (age, gender, city, rating), each a big value over a small label.
// A missing value shows a dash instead of leaving a gap.
//
// HCI notes: recognition over recall (icon + label on every tile), 4 tiles only (chunking),
// the rating is a star AND a number AND the review count, never colour alone.
export default function BasicInfo({ age, gender, city, rating, reviewCount }) {
  const items = [
    { icon: 'calendar-outline', label: 'Age', value: age ? String(age) : '-' },
    { icon: 'person-outline', label: 'Gender', value: gender || '-' },
    { icon: 'location-outline', label: 'City', value: city || '-' },
    { icon: 'star', label: reviewCount ? `${reviewCount} reviews` : 'Rating', value: rating ? rating.toFixed(1) : 'New' },
  ];
  return (
    <View style={styles.row}>
      {items.map((it) => (
        <View key={it.label} style={styles.tile} accessible accessibilityLabel={`${it.label}: ${it.value}`}>
          <Ionicons name={it.icon} size={18} color={COLORS.deepBurgundy} />
          <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>{it.value}</Text>
          <Text style={styles.label} numberOfLines={1}>{it.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, marginTop: 12 },
  tile: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 12, paddingHorizontal: 4, borderRadius: 16, backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.ashGrey },
  value: { marginTop: 2, fontSize: 16, fontWeight: '700', color: COLORS.charcoal },
  label: { fontSize: 12, color: COLORS.muted },
});
