import { StyleSheet, Text } from 'react-native';
import COLORS from '../../constants/colors';
import { getSeekerProfile } from '../../services/seekerProfile';
import { openChat } from '../../services/chats';
import { PEOPLE, withScores } from './data/mock';
import { Chips, CompatibilityCard, DetailScreen, Facts, Lifestyle, Section, labelOf } from './components/Detail';

// Person: photo, name, who they are, habits compared with yours, one action.
export default function PersonDetailScreen({ navigation, route }) {
  const mine = getSeekerProfile()?.answers ?? {};
  const p = withScores(PEOPLE, mine).find((x) => x.id === route.params?.id);
  if (!p) return null;
  const first = p.name.split(' ')[0];
  const message = () => navigation.navigate('Chat', { id: openChat(`person-${p.id}`, p.name) });
  return (
    <DetailScreen
      navigation={navigation}
      tall
      photo={p.photo}
      photoLabel={`Photo of ${p.name}`}
      heartId={p.id}
      heartLabel={p.name}
      action={`Message ${first}`}
      onAction={message}
    >
      <Text style={styles.title} accessibilityRole="header">{p.name}, {p.age}</Text>
      <Text style={styles.area}>{p.org} · {p.area}</Text>
      <Chips score={p.score} verified={p.verified} />
      {p.score != null && (
      <Section title="Compatibility">
        <CompatibilityCard score={p.score} theirs={p.answers} mine={mine} who={first} />
      </Section>
      )}
      <Section title="About">
        <Facts
          rows={[
            ['person-outline', 'Gender', p.gender],
            ['school-outline', 'Studies or works at', p.org],
            ['location-outline', 'Looking in', p.area],
            ['cash-outline', 'Budget', labelOf('budget', p.answers.budget) ?? 'Flexible'],
          ]}
        />
      </Section>
      <Section title="How you match">
        <Lifestyle theirs={p.answers} mine={mine} who={first} />
      </Section>
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700', color: COLORS.charcoal },
  area: { marginTop: 4, fontSize: 16, color: COLORS.muted },
});
