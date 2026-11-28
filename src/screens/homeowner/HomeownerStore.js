import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { getCurrentUser } from '../../services/auth';
import { STATUS_STEPS, guestById, initialConversations, initialSettings, ownerProfile, initialNotifications, initialRequests, initialRooms } from './data/mockData';

// Shared, changeable homeowner state (rooms + notifications) so every
// homeowner screen stays in sync — e.g. deleting a room updates Home,
// reading a notification updates the bell badge.
const StoreContext = createContext(null);

// Demo only: there is no review team yet, so a submitted room is approved
// automatically after a short wait. A real app would wait for an admin.
const DEMO_REVIEW_MS = 8000;

const todayLabel = () =>
  new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export function HomeownerStoreProvider({ children }) {
  const [rooms, setRooms] = useState(initialRooms);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [lastDeleted, setLastDeleted] = useState(null); // { room, index } for Undo
  const [guestRatings, setGuestRatings] = useState({}); // { [guestId]: 1-5 } your own rating of a guest
  const [requests, setRequests] = useState(initialRequests);
  const [conversations, setConversations] = useState(initialConversations);
  // Profile starts from the logged-in user; the extra details are sample data
  const [profile, setProfile] = useState(() => {
    const user = getCurrentUser();
    return { ...ownerProfile, name: user?.name ?? ownerProfile.name, email: user?.email ?? ownerProfile.email };
  });
  const [settings, setSettings] = useState(initialSettings);
  const reviewTimers = useRef({});
  const roomsNow = useRef(rooms); // latest rooms, for the review timer
  roomsNow.current = rooms;
  useEffect(() => () => Object.values(reviewTimers.current).forEach(clearTimeout), []);

  // Changes one room's verification record
  const editVerification = (roomId, change) =>
    setRooms((list) => list.map((r) => (r.id === roomId ? { ...r, verification: change(r.verification) } : r)));

  const value = useMemo(
    () => ({
      rooms,
      notifications,
      unreadCount: notifications.filter((n) => n.unread).length,
      lastDeleted,

      roomById: (id) => rooms.find((r) => r.id === id),

      addRoom: (room) => {
        // New rooms start hidden until their documents are verified
        const newRoom = {
          id: `r${Date.now()}`,
          occupiedBeds: 0,
          tenants: [],
          verification: { status: 'Not submitted', docs: {}, rejected: {} },
          ...room,
        };
        setRooms((list) => [newRoom, ...list]);
        return newRoom;
      },

      deleteRoom: (id) => {
        const index = rooms.findIndex((r) => r.id === id);
        if (index === -1) return;
        setLastDeleted({ room: rooms[index], index });
        setRooms((list) => list.filter((r) => r.id !== id));
      },

      undoDelete: () => {
        if (!lastDeleted) return;
        setRooms((list) => {
          const copy = [...list];
          copy.splice(lastDeleted.index, 0, lastDeleted.room);
          return copy;
        });
        setLastDeleted(null);
      },

      clearLastDeleted: () => setLastDeleted(null),

      // ----- Room verification -----
      uploadDocument: (roomId, key, file) =>
        editVerification(roomId, (v) => {
          const { [key]: _fixed, ...rejected } = v.rejected ?? {};
          return { ...v, docs: { ...v.docs, [key]: file }, rejected };
        }),

      removeDocument: (roomId, key) =>
        editVerification(roomId, (v) => {
          const { [key]: _removed, ...docs } = v.docs;
          return { ...v, docs };
        }),

      submitVerification: (roomId) => {
        editVerification(roomId, (v) => ({ ...v, status: 'In review', submittedOn: todayLabel(), rejected: {} }));
        clearTimeout(reviewTimers.current[roomId]);
        reviewTimers.current[roomId] = setTimeout(() => {
          const room = roomsNow.current.find((r) => r.id === roomId);
          if (room?.verification?.status !== 'In review') return; // deleted or changed meanwhile
          const name = room.name;
          editVerification(roomId, (v) => ({ ...v, status: 'Verified', verifiedOn: todayLabel() }));
          setNotifications((list) => [
            {
              id: `n${Date.now()}`,
              icon: 'shield-checkmark-outline',
              title: 'Room verified',
              text: `${name} is now listed. Roommates can find it in search.`,
              when: 'just now',
              unread: true,
              target: { screen: 'RoomDetail', params: { roomId } },
            },
            ...list,
          ]);
        }, DEMO_REVIEW_MS);
      },

      requests,
      activeRequestsCount: requests.filter((r) => r.status !== 'Resolved').length,
      requestById: (id) => requests.find((r) => r.id === id),

      // Moves a request to a status. Later steps are cleared (e.g. when reopening),
      // and a step keeps its original time if it already happened.
      setRequestStatus: (id, status) =>
        setRequests((list) =>
          list.map((r) => {
            if (r.id !== id) return r;
            const upTo = STATUS_STEPS.indexOf(status);
            const history = {};
            STATUS_STEPS.slice(0, upTo + 1).forEach((step) => {
              history[step] = r.history[step] ?? 'just now';
            });
            return { ...r, status, history };
          })
        ),

      conversations,
      unreadChats: conversations.filter((c) => c.unread > 0).length,
      conversationById: (id) => conversations.find((c) => c.id === id),
      conversationWithGuest: (guestId) => conversations.find((c) => c.guestId === guestId),

      markChatRead: (id) =>
        setConversations((list) => list.map((c) => (c.id === id && c.unread ? { ...c, unread: 0 } : c))),

      // Sends a message. If there is no chat yet (e.g. "Message tenant" for
      // someone you've never messaged), one is created. Returns the chat id.
      sendMessage: ({ conversationId, guestId, roomId, text }) => {
        const now = new Date();
        const h = now.getHours();
        const time = `${h % 12 || 12}:${String(now.getMinutes()).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
        const message = { id: `m${now.getTime()}`, from: 'me', text, time };
        const id = conversationId ?? `c${now.getTime()}`;
        setConversations((list) => {
          const existing = list.find((c) => c.id === id);
          if (existing) {
            // Move the chat to the top with the new message
            return [{ ...existing, messages: [...existing.messages, message] }, ...list.filter((c) => c.id !== id)];
          }
          const guest = guestById(guestId);
          return [{ id, name: guest?.name ?? 'Guest', guestId, kind: 'tenant', roomId, unread: 0, messages: [message] }, ...list];
        });
        return id;
      },

      profile,
      updateProfile: (changes) => setProfile((p) => ({ ...p, ...changes })),

      settings,
      // e.g. updateSetting('notifications', 'messages', false) or updateSetting('language', null, 'Urdu')
      updateSetting: (group, key, value) =>
        setSettings((s) => (key == null ? { ...s, [group]: value } : { ...s, [group]: { ...s[group], [key]: value } })),

      // Puts a saved copy back exactly as it was (used by Undo)
      restoreRequest: (saved) =>
        setRequests((list) => list.map((r) => (r.id === saved.id ? saved : r))),

      markRead: (id) =>
        setNotifications((list) => list.map((n) => (n.id === id ? { ...n, unread: false } : n))),

      guestRatings,
      rateGuest: (guestId, value) => setGuestRatings((r) => ({ ...r, [guestId]: value })),

      markAllRead: () => setNotifications((list) => list.map((n) => ({ ...n, unread: false }))),
      // Undo for "Mark all as read": put back each one's unread flag
      restoreNotifications: (saved) =>
        setNotifications((list) => list.map((n) => ({ ...n, unread: saved.find((o) => o.id === n.id)?.unread ?? n.unread }))),
    }),
    [rooms, notifications, lastDeleted, requests, conversations, profile, settings, guestRatings]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useHomeownerStore = () => useContext(StoreContext);
