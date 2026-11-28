import { StyleSheet, Text, View } from 'react-native';
import COLORS from '../constants/colors';

// "Step 2 of 3 · About you" + segmented bar.
// Visibility of system status, and relieves short-term memory in a
// multi-step form (Mandel: show progress in wizards).
export default function StepProgress({ step, steps }) {
  const total = steps.length;
  return (
    <View
      style={styles.wrap}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${step + 1} of ${total}: ${steps[step]}`}
      accessibilityValue={{ min: 1, max: total, now: step + 1 }}
    >
      <Text style={styles.text}>
        Step {step + 1} of {total} · <Text style={styles.bold}>{steps[step]}</Text>
      </Text>
      <View style={styles.bar}>
        {steps.map((name, i) => (
          <View key={name} style={[styles.segment, i <= step && styles.segmentDone]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 24,
  },
  text: {
    fontSize: 14,
    color: COLORS.muted,
    marginBottom: 8,
  },
  bold: {
    fontWeight: '700',
    color: COLORS.charcoal,
  },
  bar: {
    flexDirection: 'row',
    gap: 6,
  },
  segment: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.ashGrey,
  },
  segmentDone: {
    backgroundColor: COLORS.deepBurgundy,
  },
});
