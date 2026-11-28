import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../constants/colors';
import ErrorText from './ErrorText';

// Labelled text input.
//
// HCI notes
//  - Label always visible above the box; rules live in `helper` text under it,
//    not in the placeholder, which disappears while typing
//    (recognition rather than recall).
//  - Border colour + icon show state: burgundy = focused,
//    red + ⚠ = error, green + ✓ = valid (never colour alone).
//  - Password show/hide toggle has a 44 pt target and a spoken label.
//  - Pass `ref`, `returnKeyType="next"` and `onSubmitEditing` from the screen so
//    the keyboard's Next key moves through fields in screen order (tab order).
export default function TextField({
  ref,
  label,
  icon,
  helper,
  error,
  valid = false,
  secure = false,
  style,
  onFocus,
  onBlur,
  ...inputProps
}) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const showValid = valid && !error;

  return (
    <View style={style}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View
        style={[
          styles.box,
          focused && styles.boxFocused,
          showValid && styles.boxValid,
          error && styles.boxError,
        ]}
      >
        {icon && <Ionicons name={icon} size={20} color={COLORS.muted} style={styles.icon} />}
        <TextInput
          ref={ref}
          style={styles.input}
          placeholderTextColor={COLORS.muted}
          secureTextEntry={secure && hidden}
          accessibilityLabel={label}
          accessibilityHint={helper}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...inputProps}
        />
        {showValid && (
          <Ionicons
            name="checkmark-circle"
            size={20}
            color={COLORS.success}
            style={styles.trailing}
            accessibilityLabel="Looks good"
          />
        )}
        {secure && (
          <Pressable
            onPress={() => setHidden(!hidden)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            style={styles.eye}
          >
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={22} color={COLORS.muted} />
          </Pressable>
        )}
      </View>
      {helper && focused && !error ? <Text style={styles.helper}>{helper}</Text> : null}
      <ErrorText>{error}</ErrorText>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: 6,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.charcoal,
  },
  box: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.ashGrey,
    backgroundColor: COLORS.white,
  },
  boxFocused: {
    borderColor: COLORS.deepBurgundy,
    borderWidth: 2,
  },
  boxValid: {
    borderColor: COLORS.success,
  },
  boxError: {
    borderColor: COLORS.vermilion,
    borderWidth: 2,
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    minHeight: 50,
    paddingRight: 14,
    fontSize: 16,
    color: COLORS.charcoal,
    // The box border already shows focus; drop the browser's extra outline on web
    ...(Platform.OS === 'web' ? { outlineStyle: 'none', outlineWidth: 0 } : null),
  },
  trailing: {
    marginRight: 12,
  },
  eye: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helper: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.muted,
  },
});
