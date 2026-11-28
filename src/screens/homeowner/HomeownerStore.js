import { createContext, useContext, useMemo, useState } from 'react';
import { getCurrentUser } from '../../services/auth';
import { STATUS_STEPS, guestById, initialConversations, initialSettings, ownerProfile, initialNotifications, initialRequests, initialRooms } from './data/mockData';

// Shared, changeable homeowner state (rooms + notifications) so every
// homeowner screen stays in sync — e.g. deleting a room updates Home,
// reading a notification updates the bell badge.
const StoreContext = createContext(null);

export function HomeownerStoreProvider({ children }) {
  const [rooms, setRooms] = useState(initialRooms);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [lastDeleted, setLastDeleted] = useState(null); // { room, index } for Undo
  const [requests, setRequests] = useState(initialRequests);
  const [conversations, setConversations] = useState(initialConversations);
  // Profile starts from the logged-in user; the extra details are sample data
  const [profile, setProfile] = useState(() => {
    const user = getCurrentUser();
    return { ...ownerProfile, name: user?.name ?? ownerProfile.name, email: user?.email ?? ownerProfile.email };
  });
  const [settings, setSettings] = useState(initialSettings);

  const value = useMemo(
    () => ({
      rooms,
      notifications,
      unreadCount: notifications.filter((n) => n.unread).length,
      lastDeleted,

      roomById: (id) => rooms.find((r) => r.id === id),

      addRoom: (room) => {
        const newRoom = { id: `r${Date.now()}`, occupiedBeds: 0, tenants: [], ...room };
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

      markAllRead: () => setNotifications((list) => list.map((n) => ({ ...n, unread: false }))),
    }),
    [rooms, notifications, lastDeleted, requests, conversations, profile, settings]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useHomeownerStore = () => useContext(StoreContext);
