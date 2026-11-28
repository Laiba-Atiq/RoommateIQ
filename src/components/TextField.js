import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../constants/colors';

// Labelled text input with an optional left icon, password show/hide toggle
// and an error message underneath.
export default function TextField({ label, icon, error, secure, style, ...inputProps }) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);

  return (
    <View style={style}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View
        style={[
          styles.box,
          focused && styles.boxFocused,
          error && styles.boxError,
        ]}
      >
        {icon && <Ionicons name={icon} size={20} color={COLORS.charcoal} style={styles.icon} />}
        <TextInput
          style={styles.input}
          placeholderTextColor="#8A8A8A"
          secureTextEntry={secure && hidden}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...inputProps}
        />
        {secure && (
          <Pressable onPress={() => setHidden(!hidden)} hitSlop={10}>
            <Ionicons name={hidden ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.charcoal} />
          </Pressable>
        )}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: 6,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.charcoal,
  },
  box: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.ashGrey,
    backgroundColor: COLORS.offWhite,
  },
  boxFocused: {
    borderColor: COLORS.deepBurgundy,
  },
  boxError: {
    borderColor: COLORS.vermilion,
  },
  icon: {
    marginRight: 10,
    opacity: 0.7,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 15,
    color: COLORS.charcoal,
  },
  error: {
    marginTop: 4,
    fontSize: 12,
    color: COLORS.vermilion,
  },
});
