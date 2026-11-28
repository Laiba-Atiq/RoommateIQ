import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../constants/colors';

// Placeholder for pages that haven't been designed yet.
export default function ComingSoon({ icon = 'construct-outline', title, children }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.iconCircle}>
        <Ionicons name={icon} size={36} color={COLORS.deepBurgundy} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.text}>This page is coming soon.</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 10,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.ashGrey,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.charcoal,
  },
  text: {
    fontSize: 15,
    color: COLORS.charcoal,
    opacity: 0.7,
    marginBottom: 12,
  },
});
