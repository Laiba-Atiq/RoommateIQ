import { budgetBucket, matchScore } from '../../../utils/match';
import ROOM_PHOTOS from '../../../constants/roomPhotos';

// Mock data for the room-seeker side (no backend yet).
const room = (id, title, area, rent, type, answers, photo) => ({ id, title, area, rent, type, photo, answers: { ...answers, budget: budgetBucket(rent) } });

export const ROOMS = [
  room('r1', 'Sunny room near FAST', 'Gulberg, Lahore', 22000, 'Private room', { sleep: 'mid', noise: 'some', smoking: 'none', guests: 'sometimes' }, ROOM_PHOTOS.room1),
  room('r2', 'Quiet room in DHA', 'DHA Phase 5, Lahore', 32000, 'Private room', { sleep: 'early', noise: 'quiet', smoking: 'none', guests: 'rarely' }, ROOM_PHOTOS.room5),
  room('r3', 'Shared room in F-10', 'F-10, Islamabad', 14000, 'Shared room', { sleep: 'late', noise: 'lively', smoking: 'outside', guests: 'often' }, ROOM_PHOTOS.room6),
  room('r4', 'Cosy room in Gulshan', 'Gulshan-e-Iqbal, Karachi', 18000, 'Private room', { sleep: 'mid', noise: 'some', smoking: 'none', guests: 'sometimes' }, ROOM_PHOTOS.room4),
  room('r5', 'Room with a balcony', 'Johar Town, Lahore', 26000, 'Private room', { sleep: 'early', noise: 'some', smoking: 'outside', guests: 'sometimes' }, ROOM_PHOTOS.room2),
];

const person = (id, name, age, gender, org, area, answers) => ({ id, name, age, gender, org, area, answers });

export const PEOPLE = [
  person('p1', 'Ayesha K.', 22, 'Female', 'FAST NUCES', 'Lahore', { sleep: 'mid', clean: 'tidy', noise: 'some', guests: 'sometimes', smoking: 'none', chores: 'rota', budget: '15_25' }),
  person('p2', 'Hamza R.', 24, 'Male', 'Systems Ltd', 'Lahore', { sleep: 'late', clean: 'relaxed', noise: 'lively', guests: 'often', smoking: 'outside', chores: 'flex', budget: '25_40' }),
  person('p3', 'Sana M.', 21, 'Female', 'LUMS', 'Lahore', { sleep: 'early', clean: 'spotless', noise: 'quiet', guests: 'rarely', smoking: 'none', chores: 'rota', budget: '25_40' }),
  person('p4', 'Bilal A.', 27, 'Male', 'Careem', 'Karachi', { sleep: 'mid', clean: 'tidy', noise: 'some', guests: 'sometimes', smoking: 'none', chores: 'cleaner', budget: '15_25' }),
  person('p5', 'Mina Q.', 25, 'Female', 'NUST', 'Islamabad', { sleep: 'early', clean: 'tidy', noise: 'quiet', guests: 'sometimes', smoking: 'none', chores: 'rota', budget: 'u15' }),
];

export const withScores = (items, mine) => {
  const hasQuiz = Object.keys(mine).length > 0;
  const scored = items.map((x) => ({ ...x, score: hasQuiz ? matchScore(mine, x.answers) : null }));
  return hasQuiz ? scored.sort((a, b) => b.score - a.score) : scored;
};

export const CONVERSATIONS = [
  { id: 'c1', name: 'Ayesha K.', last: 'Hi! Is the room still available?', time: '2m', unread: 2 },
  { id: 'c2', name: 'Sana M.', last: 'Great, see you on Saturday.', time: '1h', unread: 0 },
  { id: 'c3', name: 'Bilal A.', last: 'Thanks for the details.', time: 'Yesterday', unread: 0 },
];

export const NOTIFICATIONS = [
  { id: 'n1', icon: 'heart-outline', text: 'Sana M. saved your profile', time: '5m', unread: true },
  { id: 'n2', icon: 'sparkles-outline', text: 'New 91% match: Quiet room in DHA', time: '1h', unread: true },
  { id: 'n3', icon: 'chatbubble-outline', text: 'Ayesha K. sent you a message', time: '2h', unread: true },
  { id: 'n4', icon: 'shield-checkmark-outline', text: 'Complete verification to earn your badge', time: 'Yesterday', unread: false },
];
