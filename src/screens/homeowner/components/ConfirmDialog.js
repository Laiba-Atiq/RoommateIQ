import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../../constants/colors';

// Confirmation pop-up for risky actions (e.g. deleting a room).
// Cancel is the safe, easy-to-hit option; the destructive one is clearly labelled.
// tone 'danger' = red confirm button (deleting, logging out); 'neutral' = burgundy.
// hideCancel gives a single OK button for plain messages.
export default function ConfirmDialog({ visible, title, message, confirmLabel, cancelLabel = 'Cancel', onConfirm, onCancel, icon = 'trash-outline', tone = 'danger', hideCancel = false }) {
  const danger = tone === 'danger';
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.backdrop} onPress={onCancel}>
        <Pressable style={styles.box} onPress={() => {}}>
          <View style={[styles.icon, !danger && styles.iconNeutral]}>
            <Ionicons name={icon} size={26} color={danger ? COLORS.vermilion : COLORS.deepBurgundy} />
          </View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.buttons}>
            {!hideCancel && (
              <Pressable
                onPress={onCancel}
                accessibilityRole="button"
                accessibilityLabel={cancelLabel}
                style={({ pressed }) => [styles.btn, styles.cancel, pressed && styles.pressed]}
              >
                <Text style={styles.cancelText}>{cancelLabel}</Text>
              </Pressable>
            )}
            <Pressable
              onPress={onConfirm}
              accessibilityRole="button"
              accessibilityLabel={confirmLabel}
              style={({ pressed }) => [styles.btn, danger ? styles.danger : styles.neutral, pressed && styles.pressed]}
            >
              <Text style={styles.dangerText}>{confirmLabel}</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(41, 41, 41, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  box: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: COLORS.offWhite,
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
  },
  icon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(228, 71, 40, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  iconNeutral: { backgroundColor: COLORS.ashGrey },
  neutral: { backgroundColor: COLORS.deepBurgundy },
  title: { fontSize: 18, fontWeight: '700', color: COLORS.charcoal, textAlign: 'center' },
  message: {
    fontSize: 14,
    color: COLORS.charcoal,
    opacity: 0.75,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },
  buttons: { flexDirection: 'row', gap: 10, marginTop: 20, alignSelf: 'stretch' },
  btn: { flex: 1, height: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  cancel: { borderWidth: 1.5, borderColor: COLORS.ashGrey },
  cancelText: { fontSize: 16, fontWeight: '600', color: COLORS.charcoal },
  danger: { backgroundColor: COLORS.vermilion },
  dangerText: { fontSize: 16, fontWeight: '700', color: COLORS.offWhite },
  pressed: { opacity: 0.75 },
});
