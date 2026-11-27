import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import COLORS from '../constants/colors';

// Full-width rounded button used on the auth screens.
// variant="primary"  -> filled Deep Burgundy (main action)
// variant="outline"  -> Off White with Ash Grey border (social sign-in)
export default function AuthButton({ title, icon, variant = 'outline', onPress }) {
  const primary = variant === 'primary';
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        primary ? styles.primary : styles.outline,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.content}>
        {icon && (
          <FontAwesome
            name={icon}
            size={20}
            color={primary ? COLORS.offWhite : COLORS.charcoal}
            style={styles.icon}
          />
        )}
        <Text style={[styles.text, primary && styles.primaryText]}>{title}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 54,
    borderRadius: 14,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  outline: {
    backgroundColor: COLORS.offWhite,
    borderWidth: 1.5,
    borderColor: COLORS.ashGrey,
  },
  primary: {
    backgroundColor: COLORS.deepBurgundy,
  },
  pressed: {
    opacity: 0.75,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    position: 'absolute',
    left: 0,
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.charcoal,
  },
  primaryText: {
    color: COLORS.offWhite,
  },
});
