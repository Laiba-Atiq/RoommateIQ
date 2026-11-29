import { StyleSheet, Text, View } from 'react-native';
import COLORS from '../../../constants/colors';
import PersonPhoto from '../../../components/PersonPhoto';
import { Stars } from '../../homeowner/components/HomeParts';
import { averageRating } from '../data/mock';

// Ratings and reviews for a room or a person: the average and count on top, then each
// review (who, when, stars and words). Same look as the homeowner's reviews.
//
// HCI notes: the rating is stars AND a number AND the count, never colour alone; reviewers
// are shown by name so you can judge who said it; an empty list says so instead of vanishing.
export default function ReviewList({ reviews = [], subject }) {
  const avg = averageRating(reviews);
  if (!reviews.length) {
    return <Text style={styles.empty}>No reviews of {subject} yet.</Text>;
  }
  return (
    <View>
      <View style={styles.summary} accessible accessibilityLabel={`${avg.toFixed(1)} out of 5 from ${reviews.length} review${reviews.length === 1 ? '' : 's'}`}>
        <Text style={styles.avg}>{avg.toFixed(1)}</Text>
        <View>
          <Stars value={avg} size={18} />
          <Text style={styles.count}>{reviews.length} review{reviews.length === 1 ? '' : 's'}</Text>
        </View>
      </View>
      <View style={styles.list}>
        {reviews.map((r) => (
          <View key={r.id} style={styles.card}>
            <View style={styles.head}>
              <View style={styles.avatar}>
                <Text style={styles.initials}>{r.who.split(' ').map((w) => w[0]).join('').slice(0, 2)}</Text>
                <PersonPhoto name={r.who} />
              </View>
              <View style={styles.flex}>
                <Text style={styles.who}>{r.who}</Text>
                <Text style={styles.when}>{r.when}</Text>
              </View>
              <Stars value={r.rating} />
            </View>
            <Text style={styles.text}>{r.text}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 12 },
  avg: { fontSize: 40, fontWeight: '700', color: COLORS.deepBurgundy },
  count: { marginTop: 2, fontSize: 14, color: COLORS.muted },
  list: { gap: 12 },
  card: { padding: 14, borderRadius: 16, backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.ashGrey },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 36, height: 36, borderRadius: 18, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  initials: { fontSize: 13, fontWeight: '700', color: COLORS.deepBurgundy },
  who: { fontSize: 15, fontWeight: '700', color: COLORS.charcoal },
  when: { fontSize: 13, color: COLORS.muted },
  text: { marginTop: 10, fontSize: 15, lineHeight: 21, color: COLORS.charcoal },
  empty: { fontSize: 15, color: COLORS.muted },
});
