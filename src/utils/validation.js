// Shared form rules, so every screen checks and words things the same way
// (consistency). Messages say what is wrong AND how to fix it (Nielsen #9).
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const PASSWORD_RULES = [
  { id: 'length', label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { id: 'number', label: 'Includes a number', test: (p) => /\d/.test(p) },
];

export const isEmail = (v) => EMAIL_RE.test(v.trim());
export const isStrongPassword = (p) => PASSWORD_RULES.every((r) => r.test(p));

export const emailError = (v) => {
  if (!v.trim()) return 'Enter your email address';
  if (!isEmail(v)) return 'That email looks incomplete. Check it has an @ and a domain, e.g. you@example.com';
  return '';
};

// Pakistani CNIC: 13 digits, shown as 35202-1234567-1
export const formatCnic = (v) => {
  const d = v.replace(/\D/g, '').slice(0, 13);
  if (d.length <= 5) return d;
  if (d.length <= 12) return `${d.slice(0, 5)}-${d.slice(5)}`;
  return `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12)}`;
};
export const isCnic = (v) => v.replace(/\D/g, '').length === 13;
export const cnicError = (v) => {
  const n = v.replace(/\D/g, '').length;
  if (!n) return 'Enter your CNIC number';
  if (n !== 13) return `A CNIC has 13 digits. You've entered ${n}.`;
  return '';
};

// Age is optional, but if given it must be a number and at least 18 (adults only).
export const ageError = (v) => {
  const t = String(v).trim();
  if (!t) return '';
  if (!/^\d{1,3}$/.test(t)) return 'Enter your age in numbers, e.g. 24';
  const n = Number(t);
  if (n < 18) return 'You must be 18 or older to use RoommateIQ';
  if (n > 100) return 'Enter your real age, up to 100';
  return '';
};

export const nameError = (v) => (v.trim().length < 2 ? 'Enter your full name' : '');

export const loginPasswordError = (p) => (p ? '' : 'Enter your password');

export const newPasswordError = (p) => {
  const missing = PASSWORD_RULES.filter((r) => !r.test(p)).map((r) => r.label.toLowerCase());
  return missing.length ? `Your password needs: ${missing.join(' and ')}` : '';
};

// Simulates a network call so the UI can show its loading state.
// Replace with the real API call when the backend exists.
export const fakeRequest = (ms = 900) => new Promise((resolve) => setTimeout(resolve, ms));
