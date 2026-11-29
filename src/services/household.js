import { useEffect, useState } from 'react';
import { showSnackbar } from '../utils/feedback';

// The home you live in: housemates, shared expenses, chores and maintenance requests.
// In memory until the backend exists. Everything starts empty-looking (locked) until the
// seeker joins with an invite code; then these sample housemates and items appear.
export const ME = 'me';
export const MEMBERS = [
  { id: 'me', name: 'You' },
  { id: 'p1', name: 'Ayesha K.' },
  { id: 'p2', name: 'Hamza R.' },
  { id: 'p3', name: 'Bilal A.' },
];
export const nameOf = (id) => MEMBERS.find((m) => m.id === id)?.name ?? 'Someone';
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const CATEGORIES = ['Plumbing', 'Electrical', 'Appliance', 'Furniture', 'Internet'];
export const URGENCY = ['Low', 'Medium', 'High'];
export const STEPS = ['Open', 'In progress', 'Resolved'];
export const formatPKR = (n) => `PKR ${Math.round(n).toLocaleString()}`;

let uid = 100;
const id = () => `x${uid++}`;

let state = {
  joined: false,
  expenses: [
    { id: 'e1', title: 'Electricity bill', amount: 8400, paidBy: 'p1', split: ['me', 'p1', 'p2', 'p3'], date: '3 Nov' },
    { id: 'e2', title: 'Groceries', amount: 5200, paidBy: 'me', split: ['me', 'p1', 'p2'], date: '6 Nov' },
    { id: 'e3', title: 'Internet', amount: 4000, paidBy: 'p2', split: ['me', 'p1', 'p2', 'p3'], date: '8 Nov' },
  ],
  chores: [
    { id: 'c1', title: 'Take out the rubbish', assignee: 'me', day: 'Tue', done: false },
    { id: 'c2', title: 'Clean the kitchen', assignee: 'p1', day: 'Wed', done: true },
    { id: 'c3', title: 'Wash the bathroom', assignee: 'p2', day: 'Fri', done: false },
    { id: 'c4', title: 'Vacuum the living room', assignee: 'p3', day: 'Sat', done: false },
  ],
  requests: [
    { id: 'r1', title: 'Kitchen tap is leaking', category: 'Plumbing', priority: 'High', description: 'Drips all day, water pools in the sink.', status: 'In progress', reporterName: 'Ayesha K.', history: { Open: 'Mon, 6:15 pm', 'In progress': 'Tue, 11:00 am' } },
    { id: 'r2', title: 'Bedroom light flickers', category: 'Electrical', priority: 'Low', description: '', status: 'Open', reporterName: 'You', history: { Open: 'Today, 9:40 am' } },
    { id: 'r3', title: 'Wi-Fi keeps dropping', category: 'Internet', priority: 'Medium', description: 'Disconnects every evening.', status: 'Resolved', reporterName: 'Hamza R.', history: { Open: 'Sat, 3:10 pm', 'In progress': 'Sun, 10:00 am', Resolved: 'Sun, 4:30 pm' } },
  ],
};
const listeners = new Set();
const set = (patch) => {
  state = { ...state, ...patch };
  listeners.forEach((fn) => fn());
};

export function useHousehold() {
  const [, tick] = useState(0);
  useEffect(() => {
    const fn = () => tick((n) => n + 1);
    listeners.add(fn);
    return () => listeners.delete(fn);
  }, []);
  return state;
}

export const joinHousehold = () => {
  set({ joined: true });
  showSnackbar('You joined your household');
};
export const leaveHousehold = () => {
  set({ joined: false });
  showSnackbar('You left your household');
};

// ---- expenses
export const addExpense = ({ title, amount, paidBy, split }) => {
  set({ expenses: [{ id: id(), title, amount, paidBy, split, date: 'Today' }, ...state.expenses] });
  showSnackbar('Expense added');
};

// What each housemate owes you (positive) or you owe them (negative), after splitting equally.
export function balances(expenses = state.expenses) {
  const out = {};
  MEMBERS.filter((m) => m.id !== ME).forEach((m) => (out[m.id] = 0));
  expenses.forEach((e) => {
    const share = e.amount / e.split.length;
    if (e.paidBy === ME) e.split.filter((p) => p !== ME).forEach((p) => (out[p] += share));
    else if (e.split.includes(ME)) out[e.paidBy] -= share;
  });
  return out;
}
// Paying someone back is an expense you paid, split only with them: it cancels the debt.
export const settleUp = (otherId, amount) => {
  set({ expenses: [{ id: id(), title: 'Settled up', amount, paidBy: amount > 0 ? otherId : ME, split: [amount > 0 ? ME : otherId], date: 'Today', settle: true }, ...state.expenses] });
  showSnackbar('Marked as settled');
};

// ---- chores
export const toggleChore = (cid) => set({ chores: state.chores.map((c) => (c.id === cid ? { ...c, done: !c.done } : c)) });
export const addChore = ({ title, assignee, day }) => {
  set({ chores: [...state.chores, { id: id(), title, assignee, day, done: false }] });
  showSnackbar('Chore added');
};
export const rotateChores = () => {
  set({
    chores: state.chores.map((c) => {
      const i = MEMBERS.findIndex((m) => m.id === c.assignee);
      return { ...c, assignee: MEMBERS[(i + 1) % MEMBERS.length].id, done: false };
    }),
  });
  showSnackbar('Chores rotated to the next person');
};

// ---- maintenance
export const addRequest = ({ title, category, priority, description }) => {
  set({ requests: [{ id: id(), title, category, priority, description, status: 'Open', reporterName: 'You', history: { Open: 'Just now' } }, ...state.requests] });
  showSnackbar('Request sent to your homeowner');
};
export const setRequestStatus = (rid, status) =>
  set({
    requests: state.requests.map((r) => {
      if (r.id !== rid) return r;
      const history = { ...r.history };
      if (status === 'Open') {
        delete history['In progress'];
        delete history.Resolved;
      } else {
        history[status] = 'Just now';
      }
      return { ...r, status, history };
    }),
  });
