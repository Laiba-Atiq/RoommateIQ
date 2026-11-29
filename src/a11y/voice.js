import { navigationRef } from '../navigation/navigationRef';
import { setA11y, stepZoom, ZOOM_STEPS, zoomLabel } from './settings';
import { readPage } from './pageText';
import { stopSpeaking } from './speak';

// Voice commands: turns what the user said into an action on either side of
// the app. Plain words, several ways to say each thing (users don't have to
// remember exact phrases), and every command gets a spoken/written reply.

const SIDES = {
  HomeownerApp: {
    tabs: 'HomeownerTabs',
    places: [
      { words: ['home', 'dashboard', 'start'], tab: 'Home', say: 'Home' },
      { words: ['room', 'listing'], tab: 'Rooms', say: 'Your rooms' },
      { words: ['maintenance', 'repair', 'fix', 'problem'], tab: 'Maintenance', say: 'Maintenance' },
      { words: ['message', 'chat', 'inbox'], tab: 'Messages', say: 'Messages' },
      { words: ['account', 'profile'], tab: 'Account', say: 'Your account' },
      { words: ['notification', 'alert'], stack: 'Notifications', say: 'Notifications' },
      { words: ['review', 'rating'], stack: 'Reviews', say: 'Reviews' },
      { words: ['earning', 'payout', 'money', 'rent'], stack: 'Earnings', say: 'Earnings' },
      { words: ['add room', 'new room', 'list a room'], stack: 'AddRoom', say: 'Add a room' },
      { words: ['setting'], stack: 'Settings', say: 'Settings' },
      { words: ['help', 'support'], stack: 'Help', say: 'Help centre' },
    ],
  },
  RoommateApp: {
    tabs: 'RoommateTabs',
    places: [
      { words: ['home', 'start'], tab: 'Home', say: 'Home' },
      { words: ['roommate', 'people', 'person', 'flatmate'], tab: 'Search', params: { tab: 'people' }, say: 'Roommates' },
      { words: ['search', 'find', 'room', 'browse'], tab: 'Search', params: { tab: 'rooms' }, say: 'Rooms' },
      { words: ['household', 'chore', 'expense', 'booking'], tab: 'Household', say: 'Household' },
      { words: ['message', 'chat', 'inbox'], tab: 'Messages', say: 'Messages' },
      { words: ['account', 'profile'], tab: 'Account', say: 'Your account' },
      { words: ['notification', 'alert'], stack: 'Notifications', say: 'Notifications' },
      { words: ['favourite', 'favorite', 'saved', 'heart'], stack: 'Favourites', say: 'Saved' },
    ],
  },
};

const MODES = [
  { words: ['protan', 'red weak', 'red blind'], id: 'protanopia', say: 'Protanopia colours' },
  { words: ['deutan', 'green weak', 'green blind', 'red green'], id: 'deuteranopia', say: 'Deuteranopia colours' },
  { words: ['tritan', 'blue yellow', 'blue weak'], id: 'tritanopia', say: 'Tritanopia colours' },
  { words: ['standard', 'normal colour', 'normal color', 'default colour', 'default color', 'colours off', 'colors off'], id: 'none', say: 'Standard colours' },
];

export const EXAMPLES = ['Read this page', 'Stop reading', 'Open messages', 'Zoom in', 'Go back', 'Tritanopia colours', 'Haptics off', 'What can I say?'];

export const HELP =
  'You can say: read this page, or stop reading. Open home, rooms, messages, account or notifications. Go back. Zoom in, zoom out, or normal size. ' +
  'Protanopia, deuteranopia, tritanopia or standard colours. Haptics on or off. Open accessibility.';

let lastSide = 'RoommateApp';
export function noteRoute(rootName) {
  if (SIDES[rootName]) lastSide = rootName;
}

// a word (or phrase) at the start of a word: "message" matches "messages", not "home" in "homeowner"
const has = (text, words) => words.some((w) => text.includes(` ${w}`));

// -> { ok, say, navigated }
export function runCommand(raw) {
  const text = ` ${String(raw ?? '').toLowerCase().replace(/[^a-z0-9% ]/g, ' ').replace(/\s+/g, ' ').trim()} `;
  if (!text.trim()) return { ok: false, say: "I didn't catch that. Try again." };

  if (has(text, ['what can i say', 'help me', 'command']) || text.trim() === 'help') return { ok: true, say: HELP };

  // zoom
  if (has(text, ['zoom in', 'bigger', 'larger', 'increase'])) {
    const z = stepZoom(1);
    return { ok: true, say: z ? `Zoomed in to ${zoomLabel(z)}` : 'Already at the biggest size' };
  }
  if (has(text, ['zoom out', 'smaller', 'decrease'])) {
    const z = stepZoom(-1);
    return { ok: true, say: z ? `Zoomed out to ${zoomLabel(z)}` : 'Already at normal size' };
  }
  if (has(text, ['normal size', 'reset zoom', 'actual size', 'zoom reset'])) {
    setA11y({ zoom: ZOOM_STEPS[0] });
    return { ok: true, say: 'Back to normal size' };
  }

  // haptics
  if (has(text, ['haptic', 'vibrat'])) {
    const off = has(text, ['off', 'disable', 'stop', 'no']);
    setA11y({ haptics: !off });
    return { ok: true, say: off ? 'Haptics off' : 'Haptics on' };
  }

  // reading the open page out loud
  if (has(text, ['stop', 'quiet', 'silence', 'shush', 'pause'])) {
    stopSpeaking();
    return { ok: true, say: 'Stopped reading', quiet: true };
  }
  if (has(text, ['read', 'what s on', 'whats on', 'what is on', 'describe'])) {
    const page = readPage();
    if (!page) return { ok: false, say: "There's nothing to read on this page." };
    return { ok: true, say: 'Reading this page. Say stop reading to stop.', read: page };
  }

  // colour modes
  for (const m of MODES) {
    if (has(text, m.words)) {
      setA11y({ colorMode: m.id });
      return { ok: true, say: `${m.say} on` };
    }
  }

  if (!navigationRef.isReady()) return { ok: false, say: 'Not ready yet. Try again in a moment.' };

  if (has(text, ['back', 'previous'])) {
    if (navigationRef.canGoBack()) {
      navigationRef.goBack();
      return { ok: true, say: 'Going back', navigated: true };
    }
    return { ok: false, say: "There's nowhere to go back to" };
  }

  if (has(text, ['accessib'])) {
    navigationRef.navigate('Accessibility');
    return { ok: true, say: 'Accessibility settings', navigated: true };
  }

  const root = navigationRef.getRootState()?.routes?.[navigationRef.getRootState().index]?.name;
  const sideName = SIDES[root] ? root : lastSide;
  const side = SIDES[sideName];
  const place = side.places.find((p) => has(text, p.words));
  if (place) {
    if (place.tab) navigationRef.navigate(sideName, { screen: side.tabs, params: { screen: place.tab, params: place.params } });
    else navigationRef.navigate(sideName, { screen: place.stack });
    return { ok: true, say: `Opening ${place.say}`, navigated: true };
  }

  return { ok: false, say: `Sorry, I didn't understand "${String(raw).trim()}". Say "what can I say" for ideas.` };
}

