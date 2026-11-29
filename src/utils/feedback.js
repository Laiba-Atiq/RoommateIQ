// One place for feedback pop-ups, so both users see the same thing:
//  - confirm(...)   a custom confirmation dialog (never the phone's system alert)
//  - alertDialog()  a custom message dialog with one OK button
//  - showSnackbar() a short "done" message at the bottom, optionally with Undo
// <FeedbackHost /> (mounted once in App.js) draws them. Until it is mounted these do nothing,
// and notify.js falls back to the system alert.
let host = null;

export const registerFeedbackHost = (h) => {
  host = h;
  return () => {
    if (host === h) host = null;
  };
};
export const hasFeedbackHost = () => !!host;

// { title, message, confirmText, cancelText, tone: 'danger' | 'neutral', icon, onConfirm }
export const confirmDialog = (opts) => host?.confirm(opts);
export const alertDialog = (title, message) => host?.alert(title, message);
// showSnackbar('Saved') or showSnackbar('Deleted', { actionLabel: 'Undo', onAction })
export const showSnackbar = (message, opts = {}) => host?.snack(message, opts);
