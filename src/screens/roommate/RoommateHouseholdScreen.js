import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/colors';
import InfoNote from '../../components/InfoNote';
import { TabHeader } from './components/Cards';

// Household: expenses, chores and maintenance for the home you live in. A seeker
// who hasn't moved in yet sees what will appear here, and when (empty state that
// explains itself instead of a blank page: visibility, recognition). The three
// tools are built next.
const TOOLS = [
  { icon: require('../../../assets/images/household/expenses.png'), title: 'Expenses', text: 'Split bills and see who owes whom' },
  { icon: require('../../../assets/images/household/chores.png'), title: 'Chores', text: 'A fair weekly rota with reminders' },
  { icon: require('../../../assets/images/household/maintenance.png'), title: 'Maintenance', text: 'Log problems and track them' },
];

export default function RoommateHouseholdScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <TabHeader title="Household" />
      <ScrollView contentContainerStyle={styles.content}>
        <InfoNote icon="home-outline">You're not in a household yet. These tools open up once you move in with your housemates.</InfoNote>
        <View style={styles.list}>
          {TOOLS.map((t) => (
            <View key={t.title} style={styles.row} accessible accessibilityLabel={`${t.title}. ${t.text}. Available once you join a household.`}>
              <View style={styles.tile}>
                <Image source={t.icon} style={styles.icon} contentFit="contain" accessibilityElementsHidden />
              </View>
              <View style={styles.text}>
                <Text style={styles.title}>{t.title}</Text>
                <Text style={styles.sub}>{t.text}</Text>
              </View>
              <Ionicons name="lock-closed-outline" size={20} color={COLORS.muted} />
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { paddingHorizontal: 24, paddingBottom: 100 },
  list: { gap: 12, marginTop: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, borderWidth: 1.5, borderColor: COLORS.ashGrey, backgroundColor: COLORS.white },
  tile: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  icon: { width: 34, height: 34 },
  text: { flex: 1 },
  title: { fontSize: 16, fontWeight: '700', color: COLORS.charcoal },
  sub: { marginTop: 2, fontSize: 14, color: COLORS.muted },
});
