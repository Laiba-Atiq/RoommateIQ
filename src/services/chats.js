import { useEffect, useState } from 'react';
import { CONVERSATIONS } from '../screens/roommate/data/mock';

// Seeker chats, in memory until the backend exists. Opening a chat marks it read,
// sending adds a message and moves the chat's "last message" in the Messages list.
const now = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const SEED = {
  c1: [
    { id: 'm1', from: 'them', text: 'Hi! Is the room still available?', time: '10:02' },
    { id: 'm2', from: 'them', text: 'I am a FAST student and can move in next month.', time: '10:03' },
  ],
  c2: [
    { id: 'm1', from: 'me', text: 'Hi Hamza, would you like to see the flat?', time: 'Yesterday' },
    { id: 'm2', from: 'them', text: 'Yes please. Is Saturday fine?', time: 'Yesterday' },
    { id: 'm3', from: 'me', text: 'Saturday at 4 works.', time: 'Yesterday' },
    { id: 'm4', from: 'them', text: 'Great, see you on Saturday.', time: '9:40' },
  ],
  c3: [
    { id: 'm1', from: 'me', text: 'The rent includes internet and gas.', time: 'Yesterday' },
    { id: 'm2', from: 'them', text: 'Thanks for the details.', time: 'Yesterday' },
  ],
};
let chats = CONVERSATIONS.map((c) => ({ ...c, messages: SEED[c.id] ?? [] }));
const listeners = new Set();
const emit = () => listeners.forEach((fn) => fn());

export function markRead(id) {
  chats = chats.map((c) => (c.id === id && c.unread ? { ...c, unread: 0 } : c));
  emit();
}

export function sendMessage(id, text) {
  chats = chats.map((c) =>
    c.id === id ? { ...c, messages: [...c.messages, { id: `m${Date.now()}`, from: 'me', text, time: now() }] } : c
  );
  emit();
}

export function useChats() {
  const [, tick] = useState(0);
  useEffect(() => {
    const fn = () => tick((n) => n + 1);
    listeners.add(fn);
    return () => listeners.delete(fn);
  }, []);
  return { chats, unread: chats.reduce((n, c) => n + (c.unread || 0), 0) };
}

// Open (or start) a chat with someone, e.g. from a room or a person page. Returns its id.
export function openChat(id, name) {
  const existing = chats.find((c) => c.name === name); // one chat per person
  if (existing) return existing.id;
  if (!chats.some((c) => c.id === id)) {
    chats = [{ id, name, last: '', time: '', unread: 0, messages: [] }, ...chats];
    emit();
  }
  return id;
}
