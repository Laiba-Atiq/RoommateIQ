import { getSeekerProfile, saveSeekerProfile } from './seekerProfile';
// Mock authentication until the backend exists.
// SHARED between the Laiba (roommate) and Saood (homeowner) branches —
// change it on main so both branches stay in sync.

const MOCK_USERS = [
  { email: 'homeowner@gmail.com', password: '12345678', role: 'homeowner', name: 'Saood Khan' },
  { email: 'roommate@gmail.com', password: '12345678', role: 'roommate', name: 'Laiba Atiq', age: 22, gender: 'Female', city: 'Lahore' },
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
  currentUser = user ? { email: user.email, role: user.role, name: user.name, age: user.age ?? null, gender: user.gender ?? null, city: user.city ?? null } : null;
  // the demo seeker is a returning user who already took the quiz
  if (user?.role === 'roommate' && !getSeekerProfile()) {
    saveSeekerProfile({ category: 'student', place: 'Lahore', verification: 'pending', answers: { sleep: 'mid', clean: 'tidy', noise: 'some', guests: 'sometimes', smoking: 'none', chores: 'rota', budget: '15_25' } });
  }
  return currentUser;
}

// Called when someone finishes sign-up: keeps what they told us (name, email, and the
// optional age, city, gender) as the signed-in user. Frontend only: kept in memory
// until the backend exists. `role` is set when they pick Find a room / List a room.
export function registerUser({ name, email, age, city, gender }) {
  currentUser = {
    name,
    email: email.trim().toLowerCase(),
    role: null,
    age: age ? Number(age) : null,
    city: city || null,
    gender: gender || null,
  };
  return currentUser;
}

export function getCurrentUser() {
  return currentUser;
}

export function logout() {
  currentUser = null;
}
