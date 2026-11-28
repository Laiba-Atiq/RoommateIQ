import { StyleSheet, Text, View } from 'react-native';
import COLORS from '../constants/colors';
import { isStrongPassword } from '../utils/validation';

// Password strength bar: 4 segments + a word + one hint about what to add next.
//
// Score (one point each): 8+ characters · a number · upper AND lower case ·
// a symbol or 12+ characters. The minimum to continue is 8+ characters and a
// number (isStrongPassword); until then it always reads "Too weak".
//
// HCI notes
//  - Visibility of system status: you see the strength change as you type.
//  - Never colour alone: the word ("Too weak", "Fair", "Good", "Strong") and the
//    number of filled segments carry the meaning too (universal design).
//  - Colour conventions: red only while it's below the minimum (a warning),
//    green once it's acceptable (success).
//  - The hint names the next thing to add (recognition rather than recall).

export function passwordScore(p) {
  let s = 0;
  if (p.length >= 8) s += 1;
  if (/\d/.test(p)) s += 1;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s += 1;
  if (/[^A-Za-z0-9]/.test(p) || p.length >= 12) s += 1;
  return s;
}

function describe(p) {
  const meets = isStrongPassword(p);
  const score = passwordScore(p);
  if (!meets) {
    const hint = p.length < 8 ? `Use at least 8 characters (${p.length} so far)` : 'Add a number';
    return { filled: Math.min(score, 1), label: 'Too weak', hint, color: COLORS.vermilion };
  }
  const label = score <= 2 ? 'Fair' : score === 3 ? 'Good' : 'Strong';
  const hint = score < 4 ? 'Add a capital letter or a symbol to make it stronger' : 'Great password';
  return { filled: score, label, hint, color: COLORS.success };
}

export default function PasswordStrength({ password }) {
  if (!password) {
    return <Text style={styles.empty}>Use at least 8 characters, including a number.</Text>;
  }
  const { filled, label, hint, color } = describe(password);
  return (
    <View
      style={styles.wrap}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Password strength: ${label}. ${hint}`}
      accessibilityValue={{ min: 0, max: 4, now: filled }}
      accessibilityLiveRegion="polite"
    >
      <View style={styles.bar}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={[styles.segment, i < filled && { backgroundColor: color }]} />
        ))}
      </View>
      <Text style={styles.text}>
        <Text style={[styles.label, { color }]}>{label}</Text>
        <Text style={styles.hint}> · {hint}</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 8,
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
  text: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 18,
  },
  label: {
    fontWeight: '700',
  },
  hint: {
    color: COLORS.muted,
  },
  empty: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.muted,
  },
});
