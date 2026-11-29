import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import COLORS from '../../../constants/colors';

// Short message at the bottom of the screen, with an optional action (e.g. Undo).
// Hides itself after `duration` ms.
export default function Snackbar({ visible, message, actionLabel, onAction, onHide, duration = 5000, bottom = 16 }) {
  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(onHide, duration);
    return () => clearTimeout(t);
  }, [visible, message]);

  if (!visible) return null;
  return (
    <View style={[styles.bar, { bottom }]} accessibilityLiveRegion="polite">
      <Text style={styles.text}>{message}</Text>
      {actionLabel && (
        <Pressable onPress={onAction} hitSlop={10} accessibilityRole="button" accessibilityLabel={actionLabel} style={{ minHeight: 44, justifyContent: 'center' }}>
          <Text style={styles.action}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
    minHeight: 52,
    borderRadius: 14,
    paddingHorizontal: 16,
    backgroundColor: COLORS.charcoal,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  text: { color: COLORS.offWhite, fontSize: 14, flex: 1, marginRight: 12 },
  action: { color: COLORS.softCyan, fontSize: 15, fontWeight: '700' },
});
