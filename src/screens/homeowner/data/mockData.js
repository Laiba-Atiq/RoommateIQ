// Sample data for the homeowner screens until the backend is ready.
// Rooms and notifications are copied into HomeownerStore so they can change
// (delete a room, read a notification); everything else is read-only here.

import ROOM_PHOTOS from '../../../constants/roomPhotos';

export const formatPKR = (n) => `PKR ${Number(n).toLocaleString('en-PK')}`;

export const summary = {
  month: 'November',
  rentCollected: 81000,
  rentExpected: 99000,
};


// ---------- Guests (public profile info only) ----------
export const guests = [
  {
    id: 'g1',
    name: 'Ayesha Khan',
    place: 'FAST NUCES',
    occupation: 'BS Computer Science student',
    city: 'Lahore',
    memberSince: 'January 2025',
    languages: ['English', 'Urdu'],
    about:
      'Final-year CS student. Quiet, organised and usually up early. I like cooking on weekends and keeping shared spaces tidy.',
    verified: ['Email', 'Phone', 'University ID'],
    reviewsReceived: [
      { id: 'gr1', host: 'Saood Khan', rating: 5, text: 'Paid rent on time every month and kept the room spotless.', when: 'Oct 2025' },
      { id: 'gr2', host: 'Nadia Hussain', rating: 5, text: 'Respectful and easy to communicate with. Highly recommended.', when: 'Dec 2024' },
    ],
    roomsRented: [
      { id: 'rr1', room: 'Sunny Master Bedroom', area: 'Gulberg III, Lahore', period: 'Jan 2025 – Present' },
      { id: 'rr2', room: 'Girls Hostel Room 4', area: 'Model Town, Lahore', period: 'Feb 2024 – Dec 2024' },
    ],
  },
  {
    id: 'g2',
    name: 'Ali Raza',
    place: 'LUMS',
    occupation: 'MBA student',
    city: 'Lahore',
    memberSince: 'August 2025',
    languages: ['English', 'Urdu', 'Punjabi'],
    about: 'MBA student who loves football and coffee. Friendly, but I respect quiet hours.',
    verified: ['Email', 'Phone'],
    reviewsReceived: [
      { id: 'gr3', host: 'Saood Khan', rating: 5, text: 'Great tenant, very considerate of housemates.', when: 'Nov 2025' },
      { id: 'gr4', host: 'Imran Malik', rating: 4, text: 'Reliable with rent. Sometimes had guests late, but always informed us.', when: 'Jul 2025' },
    ],
    roomsRented: [
      { id: 'rr3', room: 'Cozy Shared Room', area: 'DHA Phase 5, Lahore', period: 'Aug 2025 – Present' },
    ],
  },
  {
    id: 'g3',
    name: 'Hamza Iqbal',
    place: 'Systems Ltd',
    occupation: 'Software engineer',
    city: 'Lahore',
    memberSince: 'March 2024',
    languages: ['English', 'Urdu'],
    about: 'Software engineer working hybrid. Clean, low-maintenance and on a fixed routine.',
    verified: ['Email', 'Phone', 'Work email'],
    reviewsReceived: [
      { id: 'gr5', host: 'Saood Khan', rating: 5, text: 'Left the studio in perfect condition when he moved out.', when: 'Sep 2025' },
      { id: 'gr6', host: 'Sara Ahmed', rating: 4, text: 'Quiet and tidy. Would rent to him again.', when: 'Feb 2025' },
    ],
    roomsRented: [
      { id: 'rr4', room: 'Studio near FAST', area: 'Faisal Town, Lahore', period: 'Mar 2025 – Sep 2025' },
      { id: 'rr5', room: 'Shared Flat, Johar Town', area: 'Johar Town, Lahore', period: 'Mar 2024 – Feb 2025' },
    ],
  },
  {
    id: 'g4',
    name: 'Fatima Noor',
    place: 'UET Lahore',
    occupation: 'Civil Engineering student',
    city: 'Lahore',
    memberSince: 'September 2025',
    languages: ['Urdu', 'English'],
    about: 'Engineering student, early sleeper, loves plants.',
    verified: ['Email'],
    reviewsReceived: [
      { id: 'gr7', host: 'Saood Khan', rating: 4, text: 'Kind and tidy. Communicates well.', when: 'Nov 2025' },
    ],
    roomsRented: [
      { id: 'rr6', room: 'Cozy Shared Room', area: 'DHA Phase 5, Lahore', period: 'Sep 2025 – Present' },
    ],
  },
];

export const guestById = (id) => guests.find((g) => g.id === id);

// Average of the ratings hosts gave this guest
export const guestRating = (guest) =>
  guest.reviewsReceived.reduce((s, r) => s + r.rating, 0) / guest.reviewsReceived.length;

// ---------- Rooms (initial state for the store) ----------
export const initialRooms = [
  {
    id: 'r1',
    photo: ROOM_PHOTOS.room1,
    name: 'Sunny Master Bedroom',
    area: 'Gulberg III, Lahore',
    rent: 35000,
    type: 'Private room',
    beds: 1,
    occupiedBeds: 1,
    tenants: ['g1'],
    availableFrom: 'Feb 2026',
    amenities: ['Wi-Fi', 'Air conditioning', 'Attached bathroom', 'Kitchen access'],
    rules: 'No smoking indoors · Guests until 10 pm · Quiet hours after 11 pm',
    description: 'Bright master bedroom with a large window, wardrobe and study desk. 5 minutes from Liberty Market.',
    verification: {
      status: 'Verified',
      verifiedOn: '12 Jan 2026',
      docs: {
        ownership: { name: 'property-registry.jpg' },
        cnic: { name: 'cnic-front-back.jpg' },
        utility: { name: 'electricity-bill-oct.jpg' },
      },
      rejected: {},
    },
  },
  {
    id: 'r2',
    photo: ROOM_PHOTOS.room3,
    name: 'Cozy Shared Room',
    area: 'DHA Phase 5, Lahore',
    rent: 18000,
    type: 'Shared room',
    beds: 3,
    occupiedBeds: 2,
    tenants: ['g2', 'g4'],
    availableFrom: 'Available now',
    amenities: ['Wi-Fi', 'Laundry', 'Kitchen access', 'Parking'],
    rules: 'No smoking · Shared cleaning rota · Guests until 9 pm',
    description: 'Spacious shared room for students, close to LUMS and DHA Phase 5 market.',
    verification: {
      status: 'Verified',
      verifiedOn: '3 Mar 2026',
      docs: {
        ownership: { name: 'property-registry.jpg' },
        cnic: { name: 'cnic-front-back.jpg' },
        utility: { name: 'electricity-bill-oct.jpg' },
      },
      rejected: {},
    },
  },
  {
    id: 'r3',
    photo: ROOM_PHOTOS.room5,
    name: 'Studio near FAST',
    area: 'Faisal Town, Lahore',
    rent: 28000,
    type: 'Studio',
    beds: 1,
    occupiedBeds: 0,
    tenants: [],
    availableFrom: 'Available now',
    amenities: ['Wi-Fi', 'Air conditioning', 'Attached bathroom', 'Kitchenette'],
    rules: 'No pets · No smoking',
    description: 'Self-contained studio, a 10-minute walk from FAST NUCES. Ideal for one student or professional.',
    verification: {
      status: 'Verified',
      verifiedOn: '20 Aug 2026',
      docs: {
        ownership: { name: 'property-registry.jpg' },
        cnic: { name: 'cnic-front-back.jpg' },
        utility: { name: 'electricity-bill-oct.jpg' },
      },
      rejected: {},
    },
  },
  {
    id: 'r4',
    photo: ROOM_PHOTOS.room2,
    name: 'Rooftop Room, Johar Town',
    area: 'Johar Town, Lahore',
    rent: 15000,
    type: 'Shared room',
    beds: 2,
    occupiedBeds: 0,
    tenants: [],
    availableFrom: 'Available now',
    amenities: ['Wi-Fi', 'Parking'],
    rules: 'No smoking · Guests until 10 pm',
    description: 'Quiet two-bed rooftop room with a big balcony window, close to Emporium Mall.',
    verification: {
      status: 'Needs changes',
      submittedOn: '24 Nov 2026',
      docs: {
        ownership: { name: 'sale-deed.jpg' },
        cnic: { name: 'cnic.jpg' },
      },
      // Why a document was sent back (explained in plain words, with what to do next)
      rejected: { utility: 'The bill photo was too blurry to read the address. Upload a clearer photo of a recent bill.' },
    },
  },
  {
    id: 'r5',
    photo: ROOM_PHOTOS.room4,
    name: 'Twin Study Room, Model Town',
    area: 'Model Town, Lahore',
    rent: 22000,
    type: 'Shared room',
    beds: 2,
    occupiedBeds: 0,
    tenants: [],
    availableFrom: 'Available now',
    amenities: ['Wi-Fi', 'Air conditioning', 'Kitchen access', 'Laundry'],
    rules: 'No smoking · Quiet hours after 11 pm',
    description: 'Calm twin room with two study desks, built-in storage and AC. Good for two students.',
    verification: {
      status: 'Verified',
      verifiedOn: '2 Oct 2026',
      docs: {
        ownership: { name: 'property-registry.jpg' },
        cnic: { name: 'cnic-front-back.jpg' },
        utility: { name: 'electricity-bill.jpg' },
      },
      rejected: {},
    },
  },
  {
    id: 'r6',
    photo: ROOM_PHOTOS.room6,
    name: 'Budget Bunk Room near UET',
    area: 'GT Road, Lahore',
    rent: 12000,
    type: 'Shared room',
    beds: 2,
    occupiedBeds: 0,
    tenants: [],
    availableFrom: 'Available now',
    amenities: ['Wi-Fi', 'Laundry'],
    rules: 'No smoking · Guests until 9 pm',
    description: 'Simple, bright bunk-bed room with a clothes rail. A 5-minute walk to UET.',
    verification: {
      status: 'Verified',
      verifiedOn: '15 Oct 2026',
      docs: {
        ownership: { name: 'property-registry.jpg' },
        cnic: { name: 'cnic-front-back.jpg' },
        utility: { name: 'electricity-bill.jpg' },
      },
      rejected: {},
    },
  },
  {
    id: 'r7',
    photo: ROOM_PHOTOS.room7,
    name: 'Bright Twin Room, Township',
    area: 'Township, Lahore',
    rent: 16000,
    type: 'Shared room',
    beds: 2,
    occupiedBeds: 0,
    tenants: [],
    availableFrom: 'Available now',
    amenities: ['Wi-Fi', 'Parking', 'Kitchen access'],
    rules: 'No smoking indoors · Shared cleaning rota',
    description: 'Twin room with a balcony door, two desks and office chairs.',
    verification: {
      status: 'In review',
      submittedOn: '27 Nov 2026',
      docs: {
        ownership: { name: 'registry.jpg' },
        cnic: { name: 'cnic.jpg' },
        utility: { name: 'gas-bill-nov.jpg' },
      },
      rejected: {},
    },
  },
];

// ---------- Room verification ----------
// A room is only shown to roommates once its documents are checked.
//   'Not submitted' -> 'In review' -> 'Verified'   (or 'Needs changes' if a document is sent back)
export const VERIFICATION_DOCS = [
  {
    key: 'ownership',
    title: 'Proof of ownership',
    hint: 'Registry, fard or sale deed. Renting it out? A rent agreement that allows subletting.',
    icon: 'document-text-outline',
  },
  { key: 'cnic', title: 'Your CNIC', hint: 'Front and back of your national ID card, clearly readable.', icon: 'card-outline' },
  {
    key: 'utility',
    title: 'Recent utility bill',
    hint: 'Electricity, gas or water bill from the last 3 months showing this address.',
    icon: 'receipt-outline',
  },
];

export const isListed = (room) => room.verification?.status === 'Verified';

export const roomStatus = (room) => {
  if (room.occupiedBeds >= room.beds) return 'Occupied';
  if (room.occupiedBeds === 0) return 'Available';
  const free = room.beds - room.occupiedBeds;
  return `${free} bed${free > 1 ? 's' : ''} free`;
};

// ---------- Reviews guests left on rooms ----------
export const reviews = [
  { id: 'v1', guestId: 'g1', roomId: 'r1', rating: 5, text: 'Clean, quiet and the owner fixed everything quickly. Would stay again!', when: '2 days ago' },
  { id: 'v2', guestId: 'g2', roomId: 'r2', rating: 4, text: 'Great location near campus. Wi-Fi could be a bit faster.', when: '1 week ago' },
  { id: 'v3', guestId: 'g3', roomId: 'r3', rating: 5, text: 'Perfect for working from home. Very responsive owner.', when: '2 months ago' },
  { id: 'v4', guestId: 'g4', roomId: 'r2', rating: 5, text: 'Friendly housemates and a fair cleaning rota.', when: '3 weeks ago' },
  { id: 'v5', guestId: 'g1', roomId: 'r1', rating: 5, text: 'Rent includes everything, no surprise bills.', when: '5 months ago' },
  { id: 'v6', guestId: 'g3', roomId: 'r3', rating: 4, text: 'Nice studio, a bit noisy on weekends.', when: '6 months ago' },
  { id: 'v7', guestId: 'g2', roomId: 'r2', rating: 5, text: 'Owner is fair and quick to respond.', when: '3 months ago' },
];

export const roomReviews = (roomId) => reviews.filter((r) => r.roomId === roomId);

export const average = (list) =>
  list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0;

// ---------- Maintenance requests (initial state for the store) ----------
// status: 'Open' -> 'In progress' -> 'Resolved'. history holds when each step happened.
export const STATUS_STEPS = ['Open', 'In progress', 'Resolved'];
export const PRIORITY_ORDER = { High: 0, Medium: 1, Low: 2 };

export const CATEGORY_ICONS = {
  Plumbing: 'water-outline',
  Electrical: 'bulb-outline',
  Appliance: 'snow-outline',
  Furniture: 'hammer-outline',
  Internet: 'wifi-outline',
};

export const initialRequests = [
  {
    id: 'mr1',
    title: 'Leaking tap in kitchen',
    category: 'Plumbing',
    roomId: 'r1',
    guestId: 'g1',
    priority: 'High',
    status: 'Open',
    description:
      'The kitchen tap keeps dripping even when fully closed. Water is collecting under the sink cabinet.',
    history: { Open: 'Today, 9:40 am' },
  },
  {
    id: 'mr2',
    title: 'Broken light in hallway',
    category: 'Electrical',
    roomId: 'r2',
    guestId: 'g2',
    priority: 'Medium',
    status: 'In progress',
    description: 'The hallway ceiling light flickers and then goes off. Changing the bulb did not help.',
    history: { Open: 'Mon, 6:15 pm', 'In progress': 'Tue, 11:00 am' },
  },
  {
    id: 'mr3',
    title: 'Wardrobe door hinge loose',
    category: 'Furniture',
    roomId: 'r2',
    guestId: 'g4',
    priority: 'Low',
    status: 'Open',
    description: 'The left wardrobe door has a loose hinge and does not close properly.',
    history: { Open: 'Yesterday, 8:20 pm' },
  },
  {
    id: 'mr4',
    title: 'AC not cooling',
    category: 'Appliance',
    roomId: 'r1',
    guestId: 'g1',
    priority: 'Medium',
    status: 'Resolved',
    description: 'The air conditioner runs but the room stays warm.',
    history: { Open: '12 Oct', 'In progress': '12 Oct', Resolved: '14 Oct' },
  },
  {
    id: 'mr5',
    title: 'Wi-Fi keeps disconnecting',
    category: 'Internet',
    roomId: 'r2',
    guestId: 'g2',
    priority: 'Low',
    status: 'Resolved',
    description: 'Wi-Fi drops every few minutes in the evening.',
    history: { Open: '2 Oct', 'In progress': '3 Oct', Resolved: '5 Oct' },
  },
];

// ---------- Conversations (initial state for the store) ----------
// kind: 'inquiry' = someone interested in a room, 'tenant' = current/past tenant.
// guestId links to a public profile when the person has one.
// from: 'me' (homeowner) or 'them'.
export const initialConversations = [
  {
    id: 'c1',
    name: 'Usman Tariq',
    kind: 'inquiry',
    roomId: 'r3',
    unread: 2,
    messages: [
      { id: 'c1m1', from: 'them', text: 'Assalam o Alaikum! Is the Studio near FAST still available?', time: '10:02 am' },
      { id: 'c1m2', from: 'them', text: 'Also, is electricity included in the rent?', time: '10:03 am' },
    ],
  },
  {
    id: 'c2',
    name: 'Ayesha Khan',
    guestId: 'g1',
    kind: 'tenant',
    roomId: 'r1',
    unread: 1,
    messages: [
      { id: 'c2m1', from: 'me', text: 'Hi Ayesha, just checking everything is fine with the room.', time: 'Yesterday' },
      { id: 'c2m2', from: 'them', text: 'All good, thank you! Only the kitchen tap is leaking again.', time: 'Yesterday' },
      { id: 'c2m3', from: 'them', text: "I've added a maintenance request for it.", time: '9:41 am' },
    ],
  },
  {
    id: 'c3',
    name: 'Bilal Ahmed',
    kind: 'inquiry',
    roomId: 'r3',
    unread: 1,
    messages: [
      { id: 'c3m1', from: 'them', text: 'Hi, can I visit the studio this weekend?', time: 'Yesterday' },
    ],
  },
  {
    id: 'c4',
    name: 'Zainab Ali',
    kind: 'inquiry',
    roomId: 'r3',
    unread: 1,
    messages: [
      { id: 'c4m1', from: 'them', text: 'Hello! Is the studio suitable for a female student? How far is it from FAST?', time: 'Mon' },
    ],
  },
  {
    id: 'c5',
    name: 'Ali Raza',
    guestId: 'g2',
    kind: 'tenant',
    roomId: 'r2',
    unread: 0,
    messages: [
      { id: 'c5m1', from: 'them', text: "I've sent this month's rent.", time: 'Sun' },
      { id: 'c5m2', from: 'me', text: 'Received, thank you Ali!', time: 'Sun' },
      { id: 'c5m3', from: 'them', text: 'Also, the hallway light is flickering.', time: 'Mon' },
      { id: 'c5m4', from: 'me', text: 'Thanks for telling me, an electrician is coming on Tuesday.', time: 'Mon' },
    ],
  },
];

// Ready-made replies shown in a chat, so common answers take one tap
export const QUICK_REPLIES = {
  inquiry: ['Yes, it is still available.', 'Would you like to visit this week?', 'Rent includes Wi-Fi and utilities.'],
  tenant: ['Thanks for letting me know!', "I'll get it fixed soon.", 'Received, thank you!'],
};

// ---------- Notifications (initial state for the store) ----------
// target.screen is a route name; params are passed along.
export const initialNotifications = [
  {
    id: 'n0',
    icon: 'shield-outline',
    title: 'Verification needs changes',
    text: 'Rooftop Room, Johar Town: the utility bill was unclear. Upload a new one to get listed.',
    when: '1 hour ago',
    unread: true,
    target: { screen: 'RoomVerification', params: { roomId: 'r4' } },
  },
  {
    id: 'n1',
    icon: 'water-outline',
    title: 'New maintenance request',
    text: 'Ayesha reported a leaking tap in the kitchen.',
    when: '10 min ago',
    unread: true,
    target: { screen: 'MaintenanceDetail', params: { requestId: 'mr1' } },
  },
  {
    id: 'n2',
    icon: 'chatbubble-outline',
    title: 'New message',
    text: 'Usman asked about the Studio near FAST.',
    when: '1 hour ago',
    unread: true,
    target: { screen: 'Chat', params: { conversationId: 'c1' } },
  },
  {
    id: 'n3',
    icon: 'star-outline',
    title: 'New 5-star review',
    text: 'Ayesha reviewed Sunny Master Bedroom.',
    when: '2 days ago',
    unread: true,
    target: { screen: 'Reviews' },
  },
  {
    id: 'n4',
    icon: 'cash-outline',
    title: 'Rent received',
    text: 'Ali Raza paid PKR 18,000 for Cozy Shared Room.',
    when: '3 days ago',
    unread: true,
    target: { screen: 'RoomDetail', params: { roomId: 'r2' } },
  },
  {
    id: 'n5',
    icon: 'person-add-outline',
    title: 'Profile viewed',
    text: 'Fatima Noor is interested in your listings.',
    when: '4 days ago',
    unread: false,
    target: { screen: 'GuestProfile', params: { guestId: 'g4' } },
  },
];

// ---------- Account ----------
export const ownerProfile = {
  name: 'Homeowner',
  email: '',
  phone: '0300 1234567',
  city: 'Lahore',
  about: 'I rent out rooms near Lahore universities and reply within a few hours.',
  memberSince: 'March 2024',
  verified: ['Email', 'Phone'],
  cnic: '35202-4817263-5', // sample only
};

// Marketing and data sharing are OFF by default (opt-in, ethical design)
export const initialSettings = {
  notifications: { messages: true, maintenance: true, rent: true, reviews: true, offers: false },
  privacy: { showPhone: false, showInSearch: true, shareUsage: false },
  language: 'English',
};

// Rent per room this month (Earnings page)
export const rentLedger = [
  { id: 'p1', roomId: 'r1', tenant: 'Ayesha Khan', amount: 35000, status: 'Paid', when: '1 Nov' },
  { id: 'p2', roomId: 'r2', tenant: 'Ali Raza', amount: 18000, status: 'Paid', when: '3 Nov' },
  { id: 'p3', roomId: 'r2', tenant: 'Fatima Noor', amount: 18000, status: 'Pending', when: 'Due 30 Nov' },
  { id: 'p4', roomId: 'r3', tenant: 'Usman Tariq', amount: 28000, status: 'Paid', when: 'Advance · 25 Nov' },
];
export const pastMonths = [
  { month: 'October', amount: 99000 },
  { month: 'September', amount: 96000 },
  { month: 'August', amount: 81000 },
];

export const FAQS = [
  { q: 'How do I list a new room?', a: 'Go to Rooms and tap "List a new room". Fill in the title, area and rent, pick when it is available, then tap Publish listing.' },
  { q: 'Can I undo deleting a listing?', a: 'Yes. Right after you delete a room, tap Undo in the message at the bottom of the screen.' },
  { q: 'How do maintenance requests work?', a: 'Tenants report problems from their app. Open a request in Maintenance, tap Start work when you begin, and Mark as resolved when it is fixed.' },
  { q: 'Who can see my phone number?', a: 'Nobody, unless you turn on "Show my phone number to tenants" in Settings > Privacy.' },
  { q: 'How do I change my password?', a: 'Go to Account > Settings > Change password.' },
];

// Options for the "List a new room" form
export const ROOM_TYPES = ['Private room', 'Shared room', 'Studio'];
export const AMENITIES = [
  'Wi-Fi',
  'Air conditioning',
  'Attached bathroom',
  'Kitchen access',
  'Laundry',
  'Parking',
];
