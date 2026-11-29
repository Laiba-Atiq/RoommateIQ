import { Alert, Platform } from 'react-native';
import { alertDialog, confirmDialog, hasFeedbackHost } from './feedback';

// Messages and confirmations use the app's own dialogs (src/utils/feedback.js) so they look
// the same for every user and every screen (consistency). The system alert is only a
// fallback for the moment before the app has drawn its first screen.

export function notify(title, message) {
  if (hasFeedbackHost()) return alertDialog(title, message);
  if (Platform.OS === 'web') window.alert(`${title}\n\n${message}`);
  else Alert.alert(title, message);
}

// Confirm a choice. Both buttons get equal weight (ethical design: honest choice architecture)
// and the safe option is Cancel. tone 'danger' (default) = red confirm, 'neutral' = burgundy.
export function confirmDiscard({ title, message, confirmText, cancelText = 'Cancel', onConfirm, tone = 'danger', icon }) {
  if (hasFeedbackHost()) return confirmDialog({ title, message, confirmText, cancelText, onConfirm, tone, icon });
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
    return undefined;
  }
  Alert.alert(title, message, [
    { text: cancelText, style: 'cancel' },
    { text: confirmText, style: 'destructive', onPress: onConfirm },
  ]);
  return undefined;
}
