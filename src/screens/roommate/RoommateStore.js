import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { CONVERSATIONS, NOTIFICATIONS, PEOPLE, roomById } from './data/mock';

// Shared state for the room-seeker side (in memory until a backend exists):
// chats, room booking requests and your ratings of people.
//
// Booking a room, step by step (visibility of system status at each step):
//   Request to book  ->  Waiting for owner  ->  Approved  ->  Confirm move-in  ->  You live here
// The owner's answer is simulated a few seconds after you ask, and the owner
// also writes to you in Messages, so you see the reply where you'd expect it.
const StoreContext = createContext(null);
const OWNER_REPLY_MS = 6000;

const now = () => {
  const d = new Date();
  return `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${d.getHours() < 12 ? 'am' : 'pm'}`;
};

export function RoommateStoreProvider({ children }) {
  const [conversations, setConversations] = useState(CONVERSATIONS);
  const [bookings, setBookings] = useState({}); // { [roomId]: { status: 'Requested' | 'Approved' | 'Moved in' } }
  const [personRatings, setPersonRatings] = useState({});
  const [notifications, setNotifications] = useState(NOTIFICATIONS);
  const timers = useRef({});
  useEffect(() => () => Object.values(timers.current).forEach(clearTimeout), []);

  // add a message to the chat with an owner or person, creating the chat if needed
  const pushMessage = (list, target, from, text) => {
    const key = target.kind === 'owner' ? `owner-${target.roomId}` : `person-${target.personId}`;
    const found = list.find((c) =>
      target.kind === 'owner' ? c.with.kind === 'owner' && c.with.roomId === target.roomId : c.with.kind === 'person' && c.with.personId === target.personId
    );
    const m = { id: `${key}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, from, text, time: now() };
    if (found) {
      const updated = { ...found, messages: [...found.messages, m], unread: from === 'them' ? found.unread + 1 : found.unread };
      return [updated, ...list.filter((c) => c.id !== found.id)]; // newest chat first
    }
    const name = target.kind === 'owner' ? roomById(target.roomId)?.owner : PEOPLE.find((p) => p.id === target.personId)?.name;
    return [{ id: key, name, with: target, unread: from === 'them' ? 1 : 0, messages: [m] }, ...list];
  };

  // the owner's (simulated) answer to a booking request
  const scheduleApproval = (roomId) => {
    clearTimeout(timers.current[roomId]);
    timers.current[roomId] = setTimeout(() => {
      setBookings((b) => (b[roomId]?.status === 'Requested' ? { ...b, [roomId]: { status: 'Approved' } } : b));
      setConversations((list) =>
        pushMessage(list, { kind: 'owner', roomId }, 'them', `I've approved your request for ${roomById(roomId)?.title}. Confirm your move-in in the app when you're ready.`)
      );
      setNotifications((list) => [
        {
          id: `book-${roomId}-${Date.now()}`,
          icon: 'checkmark-circle-outline',
          text: `${roomById(roomId)?.owner} approved your booking for ${roomById(roomId)?.title}`,
          time: 'Just now',
          unread: true,
          target: { screen: 'SeekerRoomDetail', params: { roomId } },
        },
        ...list,
      ]);
    }, OWNER_REPLY_MS);
  };

  const value = useMemo(() => {
    const chatFor = (target) =>
      conversations.find((c) =>
        target.kind === 'owner' ? c.with.kind === 'owner' && c.with.roomId === target.roomId : c.with.kind === 'person' && c.with.personId === target.personId
      );
    const home = Object.entries(bookings).find(([, b]) => b.status === 'Moved in');
    return {
      conversations,
      unreadChats: conversations.filter((c) => c.unread > 0).length,
      chatFor,
      sendMessage: (target, text) => setConversations((list) => pushMessage(list, target, 'me', text)),
      markChatRead: (id) => setConversations((list) => list.map((c) => (c.id === id ? { ...c, unread: 0 } : c))),

      bookings,
      bookingFor: (roomId) => bookings[roomId] ?? null,
      homeRoomId: home ? home[0] : null,
      requestBooking: (roomId) => {
        setBookings((b) => ({ ...b, [roomId]: { status: 'Requested' } }));
        scheduleApproval(roomId);
      },
      // puts a booking back exactly as it was (Undo), or removes it
      setBooking: (roomId, booking) => {
        if (booking?.status === 'Requested') scheduleApproval(roomId);
        else clearTimeout(timers.current[roomId]);
        setBookings((b) => {
          const next = { ...b };
          if (booking) next[roomId] = booking;
          else delete next[roomId];
          return next;
        });
      },
      cancelBooking: (roomId) => {
        clearTimeout(timers.current[roomId]);
        setBookings((b) => {
          const next = { ...b };
          delete next[roomId];
          return next;
        });
      },
      moveIn: (roomId) => setBookings((b) => ({ ...b, [roomId]: { status: 'Moved in' } })),

      notifications,
      unreadNotifications: notifications.filter((n) => n.unread).length,
      markNotificationRead: (id) => setNotifications((list) => list.map((n) => (n.id === id ? { ...n, unread: false } : n))),
      markAllNotificationsRead: () => setNotifications((list) => list.map((n) => ({ ...n, unread: false }))),
      restoreNotifications: (saved) =>
        setNotifications((list) => list.map((n) => ({ ...n, unread: saved.find((o) => o.id === n.id)?.unread ?? n.unread }))),

      personRatings,
      ratePerson: (id, v) => setPersonRatings((r) => ({ ...r, [id]: v })),
    };
  }, [conversations, bookings, personRatings, notifications]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useRoommateStore = () => useContext(StoreContext);
