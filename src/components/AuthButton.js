import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import COLORS from '../constants/colors';

// Full-width rounded button used across the auth flow.
// variant="primary" -> filled Deep Burgundy (the main action on a screen)
// variant="outline" -> Off White with a burgundy border (secondary action)
//
// HCI notes
//  - 54 pt tall, full width: big target close to the thumb (Fitts' law).
//  - Icon + label, never icon alone (universal design: simple & intuitive).
//  - loading=true shows a spinner + "Please wait" and blocks double taps
//    (visibility of system status, error prevention).
//  - Press feedback: darkens while pressed (feedback).
export default function AuthButton({
  title,
  icon,
  variant = 'outline',
  onPress,
  loading = false,
  disabled = false,
  accessibilityHint,
}) {
  const primary = variant === 'primary';
  const inactive = disabled || loading;
  const fg = primary ? COLORS.white : COLORS.deepBurgundy;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={loading ? `${title}, please wait` : title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        primary ? styles.primary : styles.outline,
        pressed && !inactive && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <View style={styles.content}>
        {loading ? (
          <>
            <ActivityIndicator color={fg} style={styles.icon} />
            <Text style={[styles.text, { color: fg }]}>Please wait…</Text>
          </>
        ) : (
          <>
            {icon && <MaterialCommunityIcons name={icon} size={22} color={fg} style={styles.icon} />}
            <Text style={[styles.text, { color: fg }]}>{title}</Text>
          </>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    borderRadius: 14,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  outline: {
    backgroundColor: COLORS.offWhite,
    borderWidth: 1.5,
    borderColor: COLORS.deepBurgundy,
  },
  primary: {
    backgroundColor: COLORS.deepBurgundy,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.99 }],
  },
  disabled: {
    opacity: 0.5,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: 10,
  },
  text: {
    fontSize: 16,
    fontWeight: '700',
  },
});
