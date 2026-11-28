import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/colors';
import InfoNote from '../../components/InfoNote';
import TextField from '../../components/TextField';
import AuthButton from '../../components/AuthButton';
import TextLink from '../../components/TextLink';
import { confirmDiscard } from '../../utils/notify';
import { ME, MEMBERS, balances, formatPKR, joinHousehold, leaveHousehold, useHousehold } from '../../services/household';
import { PEOPLE } from './data/mock';
import { TabHeader } from './components/Cards';

// Household: expenses, chores and maintenance for the home you live in.
//
// Before you move in these tools are locked and the page says why and how to open
// them (an invite code from a housemate), so there is no dead end. After joining it
// becomes a hub: your housemates on top, then the three tools, each with a live
// one-line summary so you rarely need to open them just to check.
//
// HCI notes: recognition over recall (summaries on the cards), big tool cards,
// icon + words, the code field says what to type and what went wrong.
const TOOLS = [
  { key: 'Expenses', icon: require('../../../assets/images/household/expenses.png'), text: 'Split bills and see who owes whom' },
  { key: 'Chores', icon: require('../../../assets/images/household/chores.png'), text: 'A fair weekly rota with reminders' },
  { key: 'Maintenance', icon: require('../../../assets/images/household/maintenance.png'), text: 'Log problems and track them' },
];
const DEMO_CODE = 'HOME24';

export default function RoommateHouseholdScreen({ navigation }) {
  const house = useHousehold();
  const [code, setCode] = useState('');
  const [tried, setTried] = useState(false);

  const join = () => {
    setTried(true);
    if (code.trim().toUpperCase() === DEMO_CODE) {
      joinHousehold();
      setCode('');
      setTried(false);
    }
  };
  const codeErr = tried && code.trim().toUpperCase() !== DEMO_CODE ? 'That code is not right. Check it with your housemate and try again.' : '';

  if (!house.joined) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <TabHeader title="Household" />
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <InfoNote icon="home-outline">You're not in a household yet. These tools open up once you move in with your housemates.</InfoNote>
          <View style={styles.list}>
            {TOOLS.map((t) => (
              <View key={t.key} style={styles.row} accessible accessibilityLabel={`${t.key}. ${t.text}. Available once you join a household.`}>
                <View style={styles.tile}>
                  <Image source={t.icon} style={styles.icon} contentFit="contain" />
                </View>
                <View style={styles.text}>
                  <Text style={styles.title}>{t.key}</Text>
                  <Text style={styles.sub}>{t.text}</Text>
                </View>
                <Ionicons name="lock-closed-outline" size={20} color={COLORS.muted} />
              </View>
            ))}
          </View>
          <View style={styles.join}>
            <Text style={styles.joinTitle} accessibilityRole="header">Moved in? Join your household</Text>
            <TextField
              label="Invite code"
              icon="key-outline"
              placeholder="e.g. HOME24"
              helper={`Ask a housemate for the code. For this demo, type ${DEMO_CODE}.`}
              autoCapitalize="characters"
              value={code}
              onChangeText={setCode}
              error={codeErr}
            />
            <AuthButton title="Join household" icon="login" variant="primary" onPress={join} />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const net = Object.values(balances(house.expenses)).reduce((a, b) => a + b, 0);
  const done = house.chores.filter((c) => c.done).length;
  const myNext = house.chores.find((c) => c.assignee === ME && !c.done);
  const open = house.requests.filter((r) => r.status !== 'fixed').length;
  const summary = {
    Expenses: Math.abs(net) < 1 ? 'All settled' : net > 0 ? `You are owed ${formatPKR(net)}` : `You owe ${formatPKR(-net)}`,
    Chores: myNext ? `Your turn: ${myNext.title} (${myNext.day})` : `${done} of ${house.chores.length} done this week`,
    Maintenance: open ? `${open} open ${open === 1 ? 'request' : 'requests'}` : 'Nothing to fix',
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <TabHeader title="Household" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading} accessibilityRole="header">Your household · {MEMBERS.length} people</Text>
        <View style={styles.members}>
          {MEMBERS.map((m) => {
            const photo = PEOPLE.find((p) => p.name === m.name)?.photo;
            return (
              <View key={m.id} style={styles.member} accessible accessibilityLabel={m.name}>
                <View style={styles.avatar}>
                  {photo ? (
                    <Image source={photo} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={{ top: 0, left: '50%' }} />
                  ) : (
                    <Text style={styles.initials}>LA</Text>
                  )}
                </View>
                <Text style={styles.memberName} numberOfLines={1}>{m.name.split(' ')[0]}</Text>
              </View>
            );
          })}
        </View>

        <View style={styles.list}>
          {TOOLS.map((t) => (
            <Pressable
              key={t.key}
              onPress={() => navigation.navigate(t.key)}
              accessibilityRole="button"
              accessibilityLabel={`${t.key}. ${summary[t.key]}. Open`}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <View style={styles.tile}>
                <Image source={t.icon} style={styles.icon} contentFit="contain" />
              </View>
              <View style={styles.text}>
                <Text style={styles.title}>{t.key}</Text>
                <Text style={styles.sub}>{summary[t.key]}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={COLORS.muted} />
            </Pressable>
          ))}
        </View>

        <View style={styles.leave}>
          <TextLink
            title="Leave household"
            onPress={() =>
              confirmDiscard({
                title: 'Leave this household?',
                message: 'The tools lock again until you join with a code. Your housemates keep their records.',
                confirmText: 'Leave',
                cancelText: 'Stay',
                onConfirm: leaveHousehold,
              })
            }
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { paddingHorizontal: 24, paddingBottom: 130 },
  heading: { fontSize: 18, fontWeight: '700', color: COLORS.charcoal },
  members: { flexDirection: 'row', gap: 16, marginTop: 12 },
  member: { alignItems: 'center', width: 64 },
  avatar: { width: 56, height: 56, borderRadius: 28, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  initials: { fontSize: 18, fontWeight: '700', color: COLORS.deepBurgundy },
  memberName: { marginTop: 6, fontSize: 13, color: COLORS.charcoal },
  list: { gap: 12, marginTop: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, borderWidth: 1.5, borderColor: COLORS.ashGrey, backgroundColor: COLORS.white },
  pressed: { backgroundColor: COLORS.burgundyTint },
  tile: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  icon: { width: 34, height: 34 },
  text: { flex: 1 },
  title: { fontSize: 16, fontWeight: '700', color: COLORS.charcoal },
  sub: { marginTop: 2, fontSize: 14, color: COLORS.muted },
  join: { marginTop: 28, gap: 14 },
  joinTitle: { fontSize: 18, fontWeight: '700', color: COLORS.charcoal },
  leave: { alignItems: 'center', marginTop: 24 },
});
