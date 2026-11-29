import { useEffect, useState } from 'react';
import ConfirmDialog from '../screens/homeowner/components/ConfirmDialog';
import Snackbar from '../screens/homeowner/components/Snackbar';
import { registerFeedbackHost } from '../utils/feedback';

// Draws the app's confirmation dialogs and "done" snackbars (see src/utils/feedback.js).
// Mounted once, so every screen of both users gets the same pop-ups.
export default function FeedbackHost() {
  const [dialog, setDialog] = useState(null); // { title, message, confirmText, cancelText, tone, icon, onConfirm, hideCancel }
  const [snack, setSnack] = useState(null); // { message, actionLabel, onAction, duration }

  useEffect(
    () =>
      registerFeedbackHost({
        confirm: (opts) => setDialog(opts),
        alert: (title, message) => setDialog({ title, message, confirmText: 'OK', hideCancel: true, tone: 'neutral', icon: 'information-circle-outline' }),
        snack: (message, opts) => setSnack({ message, ...opts }),
      }),
    []
  );

  const close = () => setDialog(null);
  return (
    <>
      <ConfirmDialog
        visible={!!dialog}
        title={dialog?.title}
        message={dialog?.message}
        confirmLabel={dialog?.confirmText ?? 'OK'}
        cancelLabel={dialog?.cancelText}
        tone={dialog?.tone}
        hideCancel={dialog?.hideCancel}
        icon={dialog?.icon ?? (dialog?.tone === 'neutral' ? 'help-circle-outline' : 'alert-circle-outline')}
        onCancel={close}
        onConfirm={() => {
          const go = dialog?.onConfirm;
          close();
          go?.();
        }}
      />
      <Snackbar
        visible={!!snack}
        message={snack?.message}
        actionLabel={snack?.actionLabel}
        onAction={() => {
          const act = snack?.onAction;
          setSnack(null);
          act?.();
        }}
        onHide={() => setSnack(null)}
        duration={snack?.duration ?? 4000}
        bottom={150}
      />
    </>
  );
}
