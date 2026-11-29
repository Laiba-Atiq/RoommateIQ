import { budgetBucket, matchScore } from '../../../utils/match';

// Mock data for the room-seeker side (no backend yet).
// extra: photo plus what the big room cards show (Verified badge, distance, tag)
const room = (id, title, area, rent, type, answers, extra) => ({ id, title, area, rent, type, ...extra, answers: { ...answers, budget: budgetBucket(rent) } });
const PHOTO = {
  cozy: require('../../../../assets/images/rooms/room-cozy.jpg'),
  desk: require('../../../../assets/images/rooms/room-desk.jpg'),
  bunk: require('../../../../assets/images/rooms/room-bunk.jpg'),
  blue: require('../../../../assets/images/rooms/room-blue.jpg'),
  artsy: require('../../../../assets/images/rooms/room-artsy.jpg'),
  whiteStudio: require('../../../../assets/images/rooms/room-white-studio.jpg'),
  whiteTwin: require('../../../../assets/images/rooms/room-white-twin.jpg'),
  whiteBunk: require('../../../../assets/images/rooms/room-white-bunk.jpg'),
};

export const ROOMS = [
  room('r6', 'Clifton Studio', 'Clifton, Karachi', 38000, 'Private room', { sleep: 'mid', noise: 'quiet', smoking: 'none', guests: 'rarely' },
    { photo: PHOTO.whiteStudio, verified: true, distance: 2.2, tag: 'Professionals' }),
  room('r7', 'Bahria Twin Room', 'Bahria Town, Rawalpindi', 20000, 'Shared room', { sleep: 'early', noise: 'quiet', smoking: 'none', guests: 'sometimes' },
    { photo: PHOTO.whiteTwin, verified: true, distance: 3.0, tag: 'Students' }),
  room('r8', 'Model Town Bunk Room', 'Model Town, Lahore', 12000, 'Shared room', { sleep: 'mid', noise: 'some', smoking: 'outside', guests: 'sometimes' },
    { photo: PHOTO.whiteBunk, verified: false, distance: 1.4, tag: 'Budget friendly' }),
  room('r1', 'Gulberg Room', 'Gulberg, Lahore', 22000, 'Private room', { sleep: 'mid', noise: 'some', smoking: 'none', guests: 'sometimes' },
    { photo: PHOTO.cozy, verified: true, distance: 2.5, tag: 'Students' }),
  room('r2', 'DHA Room', 'DHA Phase 5, Lahore', 32000, 'Private room', { sleep: 'early', noise: 'quiet', smoking: 'none', guests: 'rarely' },
    { photo: PHOTO.desk, verified: true, distance: 4.1, tag: 'Quiet home' }),
  room('r3', 'F-10 Shared Room', 'F-10, Islamabad', 14000, 'Shared room', { sleep: 'late', noise: 'lively', smoking: 'outside', guests: 'often' },
    { photo: PHOTO.bunk, verified: false, distance: 1.8, tag: 'Bunk beds' }),
  room('r4', 'Gulshan Room', 'Gulshan-e-Iqbal, Karachi', 18000, 'Private room', { sleep: 'mid', noise: 'some', smoking: 'none', guests: 'sometimes' },
    { photo: PHOTO.blue, verified: true, distance: 3.2, tag: 'Professionals' }),
  room('r5', 'Johar Town Room', 'Johar Town, Lahore', 26000, 'Private room', { sleep: 'early', noise: 'some', smoking: 'outside', guests: 'sometimes' },
    { photo: PHOTO.artsy, verified: false, distance: 5.6, tag: 'Creative home' }),
];

// verified: shown as a badge on the big roommate cards
const person = (id, name, age, gender, org, area, answers) => ({ id, name, age, gender, org, area, answers, verified: id !== 'p5' });

export const PEOPLE = [
  person('p1', 'Ayesha K.', 22, 'Female', 'FAST NUCES', 'Lahore', { sleep: 'mid', clean: 'tidy', noise: 'some', guests: 'sometimes', smoking: 'none', chores: 'rota', budget: '15_25' }),
  person('p2', 'Hamza R.', 24, 'Male', 'Systems Ltd', 'Lahore', { sleep: 'late', clean: 'relaxed', noise: 'lively', guests: 'often', smoking: 'outside', chores: 'flex', budget: '25_40' }),
  person('p3', 'Sana M.', 21, 'Female', 'LUMS', 'Lahore', { sleep: 'early', clean: 'spotless', noise: 'quiet', guests: 'rarely', smoking: 'none', chores: 'rota', budget: '25_40' }),
  person('p4', 'Bilal A.', 27, 'Male', 'Careem', 'Karachi', { sleep: 'mid', clean: 'tidy', noise: 'some', guests: 'sometimes', smoking: 'none', chores: 'cleaner', budget: '15_25' }),
  person('p5', 'Mina Q.', 25, 'Female', 'NUST', 'Islamabad', { sleep: 'early', clean: 'tidy', noise: 'quiet', guests: 'sometimes', smoking: 'none', chores: 'rota', budget: 'u15' }),
];


// Extra listing details shown on the room page
const ROOM_DETAILS = {
  r6: {
    owner: 'Sana Qureshi',
    beds: 1,
    availableFrom: 'Available now',
    description: 'Clean, modern private studio room with a work desk and a big window, close to Clifton Beach.',
    amenities: ['Wi-Fi', 'Air conditioning', 'Kitchen access', 'Parking'],
    rules: 'No smoking · Quiet hours after 10 pm',
  },
  r7: {
    owner: 'Tariq Mehmood',
    beds: 2,
    availableFrom: '1 Dec 2026',
    description: 'Twin study room with two desks and chairs in a calm gated community. Shared with one student.',
    amenities: ['Wi-Fi', 'Air conditioning', 'Laundry'],
    rules: 'No smoking · Guests until 10 pm',
  },
  r8: {
    owner: 'Hina Raza',
    beds: 2,
    availableFrom: 'Available now',
    description: 'Bright bunk-bed room for two, a short walk from the Model Town market. Friendly, budget-friendly flat.',
    amenities: ['Wi-Fi', 'Kitchen access'],
    rules: 'Smoking outside only · Guests welcome',
  },
  r1: {
    owner: 'Imran Butt',
    beds: 1,
    availableFrom: '1 Dec 2026',
    description: 'Bright private room with a desk and wardrobe, a 10-minute walk from FAST. Shared kitchen with two quiet students.',
    amenities: ['Wi-Fi', 'Air conditioning', 'Kitchen access', 'Laundry'],
    rules: 'No smoking indoors · Guests until 10 pm',
  },
  r2: {
    owner: 'Nadia Hassan',
    beds: 1,
    availableFrom: 'Available now',
    description: 'Calm double room with a desk and TV in a family home. Very quiet street, good for early risers.',
    amenities: ['Wi-Fi', 'Air conditioning', 'Parking', 'Meals on request'],
    rules: 'No smoking · Quiet hours after 10 pm',
  },
  r3: {
    owner: 'Faisal Mehmood',
    beds: 2,
    availableFrom: 'Available now',
    description: 'Budget bunk-bed room shared with one other student. Lively flat close to the F-10 markaz.',
    amenities: ['Wi-Fi', 'Laundry'],
    rules: 'Smoking on the balcony only · Guests welcome',
  },
  r4: {
    owner: 'Rabia Siddiqui',
    beds: 2,
    availableFrom: '15 Dec 2026',
    description: 'Twin study room with two desks and AC. You would share with one working professional.',
    amenities: ['Wi-Fi', 'Air conditioning', 'Kitchen access'],
    rules: 'No smoking · Shared cleaning rota',
  },
  r5: {
    owner: 'Kamran Ali',
    beds: 1,
    availableFrom: '1 Jan 2027',
    description: 'Roomy private room with a big balcony window and lots of light, near Emporium Mall.',
    amenities: ['Wi-Fi', 'Balcony', 'Parking', 'Kitchen access'],
    rules: 'Smoking on the balcony only · Guests until 11 pm',
  },
};

// Extra profile details shown on a person's page (only what they chose to share)
const PERSON_DETAILS = {
  p1: { bio: 'Computer science student. I cook a lot and like a tidy kitchen.', languages: ['Urdu', 'English'], moveIn: 'December' },
  p2: { bio: 'Software engineer, night owl, plays guitar. Easy-going about chores.', languages: ['Urdu', 'English', 'Punjabi'], moveIn: 'January' },
  p3: { bio: 'Economics student who loves early mornings, books and quiet evenings.', languages: ['Urdu', 'English'], moveIn: 'December' },
  p4: { bio: 'Works in operations, often travels for work. Happy to split a cleaner.', languages: ['Urdu', 'English', 'Sindhi'], moveIn: 'Flexible' },
  p5: { bio: 'Engineering student on a tight budget. Organised and friendly.', languages: ['Urdu', 'English', 'Pashto'], moveIn: 'February' },
};

// Reviews from people who lived there / lived with them (shown next to the owner's own ratings)
const rv = (id, who, rating, text, when) => ({ id, who, rating, text, when });
export const ROOM_REVIEWS = {
  r1: [rv('a', 'Ayesha K.', 5, 'Bright, clean and the owner fixes things quickly.', 'Oct 2026'), rv('b', 'Laiba Atiq', 4, 'Quiet street, good for studying.', 'Aug 2026')],
  r2: [rv('a', 'Mina Q.', 5, 'Very calm home and a lovely family.', 'Nov 2026'), rv('b', 'Bilal A.', 4, 'Comfortable bed and strong Wi-Fi.', 'Sep 2026'), rv('c', 'Hamza R.', 4, 'A bit pricey but worth it.', 'Jul 2026')],
  r3: [rv('a', 'Hamza R.', 3, 'Lively flat. Can be noisy at night.', 'Oct 2026'), rv('b', 'Bilal A.', 4, 'Great value and close to the market.', 'Jun 2026')],
  r4: [rv('a', 'Laiba Atiq', 5, 'Spotless and the flatmate was friendly.', 'Nov 2026'), rv('b', 'Ayesha K.', 4, 'Good light and a proper desk.', 'Aug 2026')],
  r5: [rv('a', 'Mina Q.', 4, 'Big balcony window, very sunny.', 'Oct 2026')],
  r6: [rv('a', 'Ayesha K.', 5, 'Modern and very clean. Felt safe.', 'Nov 2026'), rv('b', 'Laiba Atiq', 5, 'Best room I have rented.', 'Sep 2026')],
  r7: [rv('a', 'Bilal A.', 4, 'Quiet compound, good for exams.', 'Oct 2026'), rv('b', 'Hamza R.', 4, 'Fair rent and helpful owner.', 'Aug 2026')],
  r8: [rv('a', 'Mina Q.', 4, 'Simple but bright, perfect on a budget.', 'Sep 2026'), rv('b', 'Hamza R.', 3, 'Basic, but clean enough.', 'Jun 2026')],
};
export const PERSON_REVIEWS = {
  p1: [rv('a', 'Sana M.', 5, 'Tidy, kind and always pays on time.', 'Oct 2026'), rv('b', 'Mina Q.', 5, 'Great to live with. Cooks for everyone.', 'Jul 2026')],
  p2: [rv('a', 'Bilal A.', 4, 'Easy-going, a little loud on weekends.', 'Sep 2026'), rv('b', 'Ayesha K.', 4, 'Fun flatmate and respectful.', 'Jun 2026')],
  p3: [rv('a', 'Ayesha K.', 5, 'Super quiet and very organised.', 'Nov 2026')],
  p4: [rv('a', 'Hamza R.', 4, 'Reliable and clean. Often travelling.', 'Aug 2026'), rv('b', 'Sana M.', 5, 'Respectful of shared spaces.', 'May 2026')],
  p5: [rv('a', 'Sana M.', 5, 'Friendly and very tidy.', 'Oct 2026'), rv('b', 'Ayesha K.', 4, 'Great at keeping the chore rota.', 'Jul 2026')],
};
export const MY_REVIEWS = [rv('a', 'Sana M.', 5, 'Tidy and kind.', 'Oct 2026'), rv('b', 'Imran Butt', 5, 'Paid rent on time.', 'Aug 2026'), rv('c', 'Ayesha K.', 4, 'Great flatmate.', 'Jun 2026')];
export const averageRating = (list = []) => (list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0);
ROOMS.forEach((r) => {
  r.rating = averageRating(ROOM_REVIEWS[r.id]);
  r.reviewCount = (ROOM_REVIEWS[r.id] ?? []).length;
});

ROOMS.forEach((r) => Object.assign(r, ROOM_DETAILS[r.id]));
PEOPLE.forEach((p) => Object.assign(p, PERSON_DETAILS[p.id]));
PEOPLE.forEach((p) => {
  p.rating = averageRating(PERSON_REVIEWS[p.id]);
  p.reviewCount = (PERSON_REVIEWS[p.id] ?? []).length;
});
export const roomById = (id) => ROOMS.find((r) => r.id === id);
export const personById = (id) => PEOPLE.find((p) => p.id === id);

export const withScores = (items, mine) => {
  const hasQuiz = Object.keys(mine).length > 0;
  const scored = items.map((x) => ({ ...x, score: hasQuiz ? matchScore(mine, x.answers) : null }));
  return hasQuiz ? scored.sort((a, b) => b.score - a.score) : scored;
};

// Chats on the room-seeker side: with room OWNERS (about a listing) and with
// possible ROOMMATES. Kept separate from the homeowner inbox on purpose.
// `with`: { kind: 'owner', roomId } or { kind: 'person', personId }
const msg = (id, from, text, time) => ({ id, from, text, time });
export const CONVERSATIONS = [
  {
    id: 'c1',
    name: 'Imran Butt',
    with: { kind: 'owner', roomId: 'r1' },
    unread: 1,
    messages: [
      msg('c1m1', 'me', 'Hi! Is the Gulberg Room still free from December?', 'Mon'),
      msg('c1m2', 'them', 'Yes, it is. Would you like to come and see it this weekend?', '2m'),
    ],
  },
  {
    id: 'c2',
    name: 'Sana M.',
    with: { kind: 'person', personId: 'p3' },
    unread: 0,
    messages: [
      msg('c2m1', 'them', 'Hey! The app says we are a strong match. Are you also looking in Lahore?', 'Sat'),
      msg('c2m2', 'me', 'Yes! Somewhere quiet near campus. Want to view a few rooms together?', 'Sat'),
      msg('c2m3', 'them', 'Great, see you on Saturday.', '1h'),
    ],
  },
  {
    id: 'c3',
    name: 'Nadia Hassan',
    with: { kind: 'owner', roomId: 'r2' },
    unread: 0,
    messages: [
      msg('c3m1', 'me', 'What is included in the rent?', 'Yesterday'),
      msg('c3m2', 'them', 'Internet and water are included. Electricity is split by usage.', 'Yesterday'),
    ],
  },
];

// One-tap starters for the seeker's chats (different from the homeowner's)
export const SEEKER_QUICK_REPLIES = {
  owner: ['Is it still available?', 'Can I visit this weekend?', 'What is included in the rent?'],
  person: ['Want to look for rooms together?', 'Which area do you prefer?', 'When do you want to move in?'],
};


// target: the page a notification opens ({ screen, params }); tabs live under RoommateTabs
export const NOTIFICATIONS = [
  { id: 'n1', icon: 'heart-outline', text: 'Sana M. saved your profile', time: '5m', unread: true, target: { screen: 'PersonProfile', params: { personId: 'p3' } } },
  { id: 'n2', icon: 'sparkles-outline', text: 'New verified room in DHA Phase 5', time: '1h', unread: true, target: { screen: 'SeekerRoomDetail', params: { roomId: 'r2' } } },
  { id: 'n3', icon: 'chatbubble-outline', text: 'Imran Butt replied about Gulberg Room', time: '2h', unread: true, target: { screen: 'SeekerChat', params: { target: { kind: 'owner', roomId: 'r1' } } } },
  { id: 'n4', icon: 'shield-checkmark-outline', text: 'Complete verification to earn your badge', time: 'Yesterday', unread: false, target: { screen: 'RoommateTabs', params: { screen: 'Account' } } },
];
