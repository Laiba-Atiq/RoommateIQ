import { createContext, useContext, useMemo, useState } from 'react';
import { STATUS_STEPS, initialNotifications, initialRequests, initialRooms } from './data/mockData';

// Shared, changeable homeowner state (rooms + notifications) so every
// homeowner screen stays in sync — e.g. deleting a room updates Home,
// reading a notification updates the bell badge.
const StoreContext = createContext(null);

export function HomeownerStoreProvider({ children }) {
  const [rooms, setRooms] = useState(initialRooms);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [lastDeleted, setLastDeleted] = useState(null); // { room, index } for Undo
  const [requests, setRequests] = useState(initialRequests);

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

      // Puts a saved copy back exactly as it was (used by Undo)
      restoreRequest: (saved) =>
        setRequests((list) => list.map((r) => (r.id === saved.id ? saved : r))),

      markRead: (id) =>
        setNotifications((list) => list.map((n) => (n.id === id ? { ...n, unread: false } : n))),

      markAllRead: () => setNotifications((list) => list.map((n) => ({ ...n, unread: false }))),
    }),
    [rooms, notifications, lastDeleted, requests]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useHomeownerStore = () => useContext(StoreContext);
