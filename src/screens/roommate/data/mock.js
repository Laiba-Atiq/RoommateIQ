import { budgetBucket, matchScore } from '../../../utils/match';

// Mock data for the room-seeker side (no backend yet).
const room = (id, title, area, rent, type, extra, answers) => ({
  id, title, area, rent, type, ...extra, answers: { ...answers, budget: budgetBucket(rent) },
});

export const ROOMS = [
  // clean, white rooms first: they lead the Home page
  room('r6', 'Modern studio room in Clifton', 'Clifton, Karachi', 38000, 'Private room',
    { image: require('../../../../assets/images/rooms/room-white-studio.jpg'), verified: true, distance: 2.2, tag: 'Professionals' },
    { sleep: 'mid', noise: 'quiet', smoking: 'none', guests: 'rarely' }),
  room('r7', 'Twin study room in Bahria Town', 'Bahria Town, Rawalpindi', 20000, 'Shared room',
    { image: require('../../../../assets/images/rooms/room-white-twin.jpg'), verified: true, distance: 3.0, tag: 'Students' },
    { sleep: 'early', noise: 'quiet', smoking: 'none', guests: 'sometimes' }),
  room('r8', 'Bright bunk room in Model Town', 'Model Town, Lahore', 12000, 'Shared room',
    { image: require('../../../../assets/images/rooms/room-white-bunk.jpg'), verified: false, distance: 1.4, tag: 'Budget friendly' },
    { sleep: 'mid', noise: 'some', smoking: 'outside', guests: 'sometimes' }),
  room('r1', 'Cozy room in Gulberg', 'Gulberg, Lahore', 28000, 'Private room',
    { image: require('../../../../assets/images/rooms/room-cozy.jpg'), verified: true, distance: 2.5, tag: 'Female only' },
    { sleep: 'mid', noise: 'some', smoking: 'none', guests: 'sometimes' }),
  room('r2', 'Quiet study room in DHA', 'DHA Phase 5, Lahore', 32000, 'Private room',
    { image: require('../../../../assets/images/rooms/room-desk.jpg'), verified: true, distance: 4.1, tag: 'Students' },
    { sleep: 'early', noise: 'quiet', smoking: 'none', guests: 'rarely' }),
  room('r3', 'Shared room in F-10', 'F-10, Islamabad', 14000, 'Shared room',
    { image: require('../../../../assets/images/rooms/room-bunk.jpg'), verified: false, distance: 1.8, tag: 'Bunk beds' },
    { sleep: 'late', noise: 'lively', smoking: 'outside', guests: 'often' }),
  room('r4', 'Bright blue room in Gulshan', 'Gulshan-e-Iqbal, Karachi', 18000, 'Private room',
    { image: require('../../../../assets/images/rooms/room-blue.jpg'), verified: true, distance: 3.2, tag: 'Professionals' },
    { sleep: 'mid', noise: 'some', smoking: 'none', guests: 'sometimes' }),
  room('r5', 'Artsy room in Johar Town', 'Johar Town, Lahore', 26000, 'Private room',
    { image: require('../../../../assets/images/rooms/room-artsy.jpg'), verified: false, distance: 5.6, tag: 'Creative home' },
    { sleep: 'early', noise: 'some', smoking: 'outside', guests: 'sometimes' }),
];

const person = (id, name, age, gender, org, area, photo, answers) => ({ id, name, age, gender, org, area, photo, answers, verified: id !== 'p4' });

export const PEOPLE = [
  person('p1', 'Ayesha K.', 22, 'Female', 'FAST NUCES', 'Lahore', require('../../../../assets/images/people/person-1.webp'),
    { sleep: 'mid', clean: 'tidy', noise: 'some', guests: 'sometimes', smoking: 'none', chores: 'rota', budget: '15_25' }),
  person('p2', 'Hamza R.', 21, 'Male', 'LUMS', 'Lahore', require('../../../../assets/images/people/person-2.png'),
    { sleep: 'late', clean: 'relaxed', noise: 'lively', guests: 'often', smoking: 'outside', chores: 'flex', budget: '25_40' }),
  person('p3', 'Bilal A.', 26, 'Male', 'Systems Ltd', 'Lahore', require('../../../../assets/images/people/person-3.png'),
    { sleep: 'mid', clean: 'tidy', noise: 'some', guests: 'sometimes', smoking: 'none', chores: 'cleaner', budget: '15_25' }),
  person('p4', 'Imran S.', 52, 'Male', 'Self-employed', 'Islamabad', require('../../../../assets/images/people/person-4.png'),
    { sleep: 'early', clean: 'spotless', noise: 'quiet', guests: 'rarely', smoking: 'none', chores: 'rota', budget: '25_40' }),
];

export const withScores = (items, mine) => {
  const hasQuiz = Object.keys(mine).length > 0;
  const scored = items.map((x) => ({ ...x, score: hasQuiz ? matchScore(mine, x.answers) : null }));
  return hasQuiz ? scored.sort((a, b) => b.score - a.score) : scored;
};

export const CONVERSATIONS = [
  { id: 'c1', name: 'Ayesha K.', last: 'Hi! Is the room still available?', time: '2m', unread: 2 },
  { id: 'c2', name: 'Hamza R.', last: 'Great, see you on Saturday.', time: '1h', unread: 0 },
  { id: 'c3', name: 'Bilal A.', last: 'Thanks for the details.', time: 'Yesterday', unread: 0 },
];

export const NOTIFICATIONS = [
  { id: 'n1', icon: 'heart-outline', text: 'Hamza R. saved your profile', time: '5m', unread: true },
  { id: 'n2', icon: 'sparkles-outline', text: 'New verified room in DHA Phase 5', time: '1h', unread: true },
  { id: 'n3', icon: 'chatbubble-outline', text: 'Ayesha K. sent you a message', time: '2h', unread: true },
  { id: 'n4', icon: 'shield-checkmark-outline', text: 'Complete verification to earn your badge', time: 'Yesterday', unread: false },
];
