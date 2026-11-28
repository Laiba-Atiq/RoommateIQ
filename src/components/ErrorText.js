import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../constants/colors';

// One consistent error style used under every field.
// Colour + icon + words, so it still reads for colour-blind users
// (universal design: colour is never the only signal).
// accessibilityLiveRegion makes screen readers announce it when it appears.
export default function ErrorText({ children }) {
  if (!children) return null;
  return (
    <View style={styles.row} accessibilityLiveRegion="polite" accessibilityRole="alert">
      <Ionicons name="alert-circle" size={16} color={COLORS.vermilion} style={styles.icon} />
      <Text style={styles.text}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 6,
  },
  icon: {
    marginRight: 6,
    marginTop: 1,
  },
  text: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.vermilion,
  },
});
