import { createContext, useContext, useMemo, useState } from 'react';
import { initialNotifications, initialRooms } from './data/mockData';

// Shared, changeable homeowner state (rooms + notifications) so every
// homeowner screen stays in sync — e.g. deleting a room updates Home,
// reading a notification updates the bell badge.
const StoreContext = createContext(null);

export function HomeownerStoreProvider({ children }) {
  const [rooms, setRooms] = useState(initialRooms);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [lastDeleted, setLastDeleted] = useState(null); // { room, index } for Undo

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

      markRead: (id) =>
        setNotifications((list) => list.map((n) => (n.id === id ? { ...n, unread: false } : n))),

      markAllRead: () => setNotifications((list) => list.map((n) => ({ ...n, unread: false }))),
    }),
    [rooms, notifications, lastDeleted]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useHomeownerStore = () => useContext(StoreContext);
