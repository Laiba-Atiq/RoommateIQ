import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../constants/colors';

// A calm, informative note on a Soft Cyan tint (the palette's secondary colour).
// For hints and reassurance, never for errors (those are red, see ErrorText).
// Icon + text, so it doesn't rely on colour (universal design).
export default function InfoNote({ icon = 'information-circle-outline', children, style }) {
  return (
    <View style={[styles.box, style]} accessible accessibilityRole="text">
      <Ionicons name={icon} size={18} color={COLORS.charcoal} style={styles.icon} />
      <Text style={styles.text}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: COLORS.softCyanTint,
    borderWidth: 1,
    borderColor: COLORS.softCyan,
  },
  icon: {
    marginTop: 1,
  },
  text: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.charcoal,
  },
});
