// Mock authentication until the backend exists.
// SHARED between the Laiba (roommate) and Saood (homeowner) branches —
// change it on main so both branches stay in sync.

const MOCK_USERS = [
  { email: 'homeowner@gmail.com', password: '12345678', role: 'homeowner', name: 'Saood Khan' },
  { email: 'roommate@gmail.com', password: '12345678', role: 'roommate', name: 'Laiba Atiq' },
];

// Route name for each role's part of the app (registered in App.js)
export const ROLE_HOME = {
  homeowner: 'HomeownerApp',
  roommate: 'RoommateApp',
};

let currentUser = null;

// Returns the user on success, or null if the email/password don't match.
export function login(email, password) {
  const user = MOCK_USERS.find(
    (u) => u.email === email.trim().toLowerCase() && u.password === password
  );
  currentUser = user ? { email: user.email, role: user.role, name: user.name } : null;
  return currentUser;
}

export function getCurrentUser() {
  return currentUser;
}

export function logout() {
  currentUser = null;
}
