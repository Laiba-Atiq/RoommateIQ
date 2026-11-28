import { Alert, Platform } from 'react-native';

// Alert.alert does nothing on web, so fall back to the browser dialogs there.
// Keeps feedback visible on every platform (visibility of system status).

export function notify(title, message) {
  if (Platform.OS === 'web') window.alert(`${title}\n\n${message}`);
  else Alert.alert(title, message);
}

// Confirm a destructive choice. Both buttons get equal weight (ethical design:
// honest choice architecture), and the safe option is the default/cancel.
export function confirmDiscard({ title, message, confirmText, cancelText, onConfirm }) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: cancelText, style: 'cancel' },
    { text: confirmText, style: 'destructive', onPress: onConfirm },
  ]);
}
