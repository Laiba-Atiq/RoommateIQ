import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../../constants/colors';
import { QUIZ } from '../../../constants/quiz';
import { HeartButton, MatchChip, VerifiedChip } from './Cards';

// Shared pieces of the Room and Person detail screens.
//
// HCI notes
//  - Same structure on both: photo, who/what, chips, lifestyle, one main action
//    (consistency). The action is pinned at the bottom so it's always in reach (Fitts).
//  - Back and heart are 44 pt buttons on the photo, with spoken labels.
//  - "How you match" lists each habit with both answers and a words + icon verdict
//    (Same / Different), never colour alone.

export const labelOf = (qid, value) => QUIZ.find((q) => q.id === qid)?.options.find((o) => o[0] === value)?.[1];
const titleOf = (qid) => ({ sleep: 'Sleep', clean: 'Tidiness', noise: 'Noise', guests: 'Guests', smoking: 'Smoking', chores: 'Chores', budget: 'Budget' }[qid] ?? qid);

export function DetailScreen({ navigation, photo, photoLabel, heartId, heartLabel, action, onAction, children, tall }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.safe}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 + insets.bottom }} showsVerticalScrollIndicator={false}>
        <View style={[styles.photo, tall && styles.photoTall]}>
          {photo ? (
            <Image source={photo} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={{ top: 0, left: '50%' }} accessibilityLabel={photoLabel} />
          ) : null}
          <LinearGradient pointerEvents="none" colors={['rgba(250,250,250,0)', COLORS.offWhite]} style={styles.photoFade} />
          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={[styles.round, { top: insets.top + 8, left: 16 }]}
          >
            <Ionicons name="arrow-back" size={22} color={COLORS.charcoal} />
          </Pressable>
          <HeartButton id={heartId} label={heartLabel} style={[styles.round, { top: insets.top + 8, right: 16 }]} />
        </View>
        <View style={styles.body}>{children}</View>
      </ScrollView>
      <SafeAreaView edges={['bottom']} style={styles.cta}>
        <Pressable
          onPress={onAction}
          accessibilityRole="button"
          accessibilityLabel={action}
          style={({ pressed }) => [styles.ctaBtn, pressed && styles.ctaPressed]}
        >
          <Ionicons name="chatbubble-ellipses-outline" size={22} color={COLORS.white} />
          <Text style={styles.ctaText}>{action}</Text>
        </Pressable>
      </SafeAreaView>
    </View>
  );
}

export function Chips({ score, verified, extra }) {
  return (
    <View style={styles.chips}>
      {verified && <VerifiedChip />}
      {score != null && <MatchChip score={score} />}
      {extra}
    </View>
  );
}

// Overall score, a bar, a plain-words verdict and how many habits line up.
export function CompatibilityCard({ score, theirs, mine, who }) {
  if (score == null) return null;
  const ids = ['sleep', 'clean', 'noise', 'guests', 'smoking', 'chores', 'budget'].filter((id) => theirs[id] && mine[id]);
  const same = ids.filter((id) => theirs[id] === mine[id]).length;
  const word = score >= 80 ? 'Great match' : score >= 60 ? 'Good match' : 'Some differences';
  return (
    <View style={styles.score} accessible accessibilityLabel={`Compatibility ${score} percent. ${word}. ${same} of ${ids.length} habits are the same as yours.`}>
      <View style={styles.scoreTop}>
        <Text style={styles.scoreNum}>{score}%</Text>
        <View style={styles.flex}>
          <Text style={styles.scoreWord}>{word}</Text>
          <Text style={styles.scoreSub}>{same} of {ids.length} habits are the same as yours</Text>
        </View>
      </View>
      <View style={styles.bar}>
        <View style={[styles.barFill, { width: `${score}%` }]} />
      </View>
    </View>
  );
}

export function Section({ title, children }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header">{title}</Text>
      {children}
    </View>
  );
}

export function Facts({ rows }) {
  return (
    <View style={styles.card}>
      {rows.map(([icon, label, value], i) => (
        <View key={label} style={[styles.fact, i > 0 && styles.divider]}>
          <Ionicons name={icon} size={20} color={COLORS.deepBurgundy} />
          <Text style={styles.factLabel}>{label}</Text>
          <Text style={styles.factValue} numberOfLines={1}>{value}</Text>
        </View>
      ))}
    </View>
  );
}

// Each habit: theirs vs yours, with a Same / Close / Different verdict.
export function Lifestyle({ theirs, mine, who }) {
  const ids = ['sleep', 'clean', 'noise', 'guests', 'smoking', 'chores', 'budget'].filter((id) => theirs[id]);
  const hasMine = mine && Object.keys(mine).length > 0;
  return (
    <View style={styles.card}>
      {ids.map((id, i) => {
        let verdict = null;
        if (hasMine && mine[id]) {
          verdict = theirs[id] === mine[id] ? ['checkmark-circle', 'Same'] : ['swap-horizontal', 'Different'];
        }
        return (
          <View key={id} style={[styles.fact, i > 0 && styles.divider]}>
            <View style={styles.flex}>
              <Text style={styles.habit}>{titleOf(id)}</Text>
              <Text style={styles.habitSub}>
                {who}: {labelOf(id, theirs[id])}
                {hasMine && mine[id] ? `  ·  You: ${labelOf(id, mine[id])}` : ''}
              </Text>
            </View>
            {verdict && (
              <View style={styles.verdict}>
                <Ionicons name={verdict[0]} size={16} color={COLORS.charcoal} />
                <Text style={styles.verdictText}>{verdict[1]}</Text>
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  flex: { flex: 1 },
  photo: { height: 300, backgroundColor: COLORS.ashGrey },
  photoTall: { height: 360 },
  photoFade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 70 },
  round: { position: 'absolute', width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.92)' },
  body: { paddingHorizontal: 24, marginTop: -8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  section: { marginTop: 24 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: COLORS.charcoal, marginBottom: 10 },
  card: { borderRadius: 18, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.ashGrey, paddingHorizontal: 16 },
  fact: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  divider: { borderTopWidth: 1, borderTopColor: COLORS.ashGrey },
  factLabel: { flex: 1, fontSize: 15, color: COLORS.muted },
  factValue: { flexShrink: 1, fontSize: 15, fontWeight: '700', color: COLORS.charcoal },
  habit: { fontSize: 15, fontWeight: '700', color: COLORS.charcoal },
  habitSub: { marginTop: 2, fontSize: 13, color: COLORS.muted },
  verdict: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 4, paddingHorizontal: 10, borderRadius: 14, backgroundColor: COLORS.softCyan },
  verdictText: { fontSize: 13, fontWeight: '700', color: COLORS.charcoal },
  score: { padding: 16, borderRadius: 18, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.ashGrey },
  scoreTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  scoreNum: { fontSize: 40, fontWeight: '700', color: COLORS.deepBurgundy },
  scoreWord: { fontSize: 17, fontWeight: '700', color: COLORS.charcoal },
  scoreSub: { marginTop: 2, fontSize: 14, color: COLORS.muted },
  bar: { marginTop: 12, height: 10, borderRadius: 5, backgroundColor: COLORS.ashGrey, overflow: 'hidden' },
  barFill: { height: 10, borderRadius: 5, backgroundColor: COLORS.deepBurgundy },
  hint: { paddingVertical: 14, fontSize: 14, color: COLORS.muted },
  cta: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 24, paddingTop: 12, backgroundColor: COLORS.offWhite, borderTopWidth: 1, borderTopColor: COLORS.ashGrey },
  ctaBtn: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 8, borderRadius: 28, backgroundColor: COLORS.deepBurgundy },
  ctaPressed: { backgroundColor: COLORS.burgundyPressed },
  ctaText: { fontSize: 17, fontWeight: '700', color: COLORS.white },
});
