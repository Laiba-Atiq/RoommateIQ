import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../constants/colors';
import ScreenHeader from '../../components/ScreenHeader';
import { useHomeownerStore } from './HomeownerStore';
import { cardStyle } from './components/HomeParts';

const LANGUAGES = [
  { value: 'English', native: 'English' },
  { value: 'Urdu', native: 'اردو' },
];

// Pick one language. The choice saves straight away.
export default function LanguageScreen({ navigation }) {
  const { settings, updateSetting } = useHomeownerStore();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <ScreenHeader title="Language" subtitle="Choose the language for the app" onBack={() => navigation.goBack()} />

        <View style={styles.card} accessibilityRole="radiogroup">
          {LANGUAGES.map((l, i) => {
            const selected = settings.language === l.value;
            return (
              <Pressable
                key={l.value}
                onPress={() => updateSetting('language', null, l.value)}
                style={({ pressed }) => [
                  styles.row,
                  i < LANGUAGES.length - 1 && styles.divider,
                  selected && styles.selected,
                  pressed && styles.pressed,
                ]}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
              >
                <View style={styles.flex}>
                  <Text style={styles.label}>{l.value}</Text>
                  {l.native !== l.value && <Text style={styles.native}>{l.native}</Text>}
                </View>
                <Ionicons
                  name={selected ? 'radio-button-on' : 'radio-button-off'}
                  size={24}
                  color={selected ? COLORS.deepBurgundy : COLORS.charcoal}
                  style={!selected && styles.faint}
                />
              </Pressable>
            );
          })}
        </View>

        {settings.language === 'Urdu' && (
          <View style={styles.note}>
            <Ionicons name="information-circle-outline" size={18} color={COLORS.deepBurgundy} />
            <Text style={styles.noteText}>Urdu translation is coming soon. Until then, the app stays in English.</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { padding: 20 },
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  faint: { opacity: 0.4 },
  card: { ...cardStyle, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, minHeight: 64 },
  divider: { borderBottomWidth: 1, borderBottomColor: COLORS.ashGrey },
  selected: { backgroundColor: 'rgba(169, 220, 224, 0.25)' },
  label: { fontSize: 16, fontWeight: '600', color: COLORS.charcoal },
  native: { fontSize: 14, color: COLORS.charcoal, opacity: 0.7, marginTop: 2, textAlign: 'left', writingDirection: 'ltr' },
  note: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    marginTop: 16,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(169, 220, 224, 0.25)',
  },
  noteText: { flex: 1, fontSize: 14, color: COLORS.charcoal },
});
