// Sample data for the homeowner screens until the backend is ready.

export const summary = {
  month: 'November',
  rentCollected: 81000,
  rentExpected: 99000,
  occupiedBeds: 5,
  totalBeds: 6,
};

export const stats = [
  { key: 'listings', icon: 'bed-outline', value: '3', label: 'Listings' },
  { key: 'rating', icon: 'star-outline', value: '4.8', label: 'Avg rating' },
  { key: 'requests', icon: 'construct-outline', value: '2', label: 'Open requests' },
];

export const needsAttention = [
  {
    id: 'm1',
    icon: 'water-outline',
    title: 'Leaking tap in kitchen',
    detail: 'Sunny Master Bedroom · reported today',
    priority: 'High',
    target: 'Maintenance',
  },
  {
    id: 'q1',
    icon: 'chatbubble-ellipses-outline',
    title: '3 new room inquiries',
    detail: 'Studio near FAST · reply to keep them interested',
    target: 'Messages',
  },
  {
    id: 'm2',
    icon: 'bulb-outline',
    title: 'Broken light in hallway',
    detail: 'Cozy Shared Room · in progress',
    priority: 'Medium',
    target: 'Maintenance',
  },
];

export const topRooms = [
  {
    id: 'r1',
    name: 'Sunny Master Bedroom',
    area: 'Gulberg III, Lahore',
    rent: 35000,
    rating: 4.9,
    reviews: 23,
    status: 'Occupied',
  },
  {
    id: 'r2',
    name: 'Cozy Shared Room',
    area: 'DHA Phase 5, Lahore',
    rent: 18000,
    rating: 4.8,
    reviews: 17,
    status: '1 bed free',
  },
  {
    id: 'r3',
    name: 'Studio near FAST',
    area: 'Faisal Town, Lahore',
    rent: 28000,
    rating: 4.6,
    reviews: 11,
    status: 'Available',
  },
];

export const topGuests = [
  { id: 'g1', name: 'Ayesha Khan', place: 'FAST NUCES', rating: 4.9, note: 'Stayed 10 months' },
  { id: 'g2', name: 'Ali Raza', place: 'LUMS', rating: 4.8, note: 'Current tenant' },
  { id: 'g3', name: 'Hamza Iqbal', place: 'Systems Ltd', rating: 4.7, note: 'Stayed 6 months' },
];

export const recentReviews = [
  {
    id: 'v1',
    author: 'Ayesha Khan',
    room: 'Sunny Master Bedroom',
    rating: 5,
    text: 'Clean, quiet and the owner fixed everything quickly. Would stay again!',
    when: '2 days ago',
  },
  {
    id: 'v2',
    author: 'Ali Raza',
    room: 'Cozy Shared Room',
    rating: 4,
    text: 'Great location near campus. Wi-Fi could be a bit faster.',
    when: '1 week ago',
  },
];

export const notifications = [
  {
    id: 'n1',
    icon: 'water-outline',
    title: 'New maintenance request',
    text: 'Ayesha reported a leaking tap in the kitchen.',
    when: '10 min ago',
    unread: true,
  },
  {
    id: 'n2',
    icon: 'chatbubble-outline',
    title: 'New message',
    text: 'Usman asked about the Studio near FAST.',
    when: '1 hour ago',
    unread: true,
  },
  {
    id: 'n3',
    icon: 'star-outline',
    title: 'New 5-star review',
    text: 'Ayesha reviewed Sunny Master Bedroom.',
    when: '2 days ago',
    unread: true,
  },
  {
    id: 'n4',
    icon: 'cash-outline',
    title: 'Rent received',
    text: 'Ali Raza paid PKR 18,000 for November.',
    when: '3 days ago',
    unread: true,
  },
];

export const formatPKR = (n) => `PKR ${n.toLocaleString('en-PK')}`;
