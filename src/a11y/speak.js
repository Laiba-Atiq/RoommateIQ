import { useSyncExternalStore } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import * as Speech from 'expo-speech';

// One place that talks. If the phone's own screen reader (TalkBack /
// VoiceOver) is on, we hand the words to it instead of speaking ourselves,
// so the two voices never talk over each other.

let reading = false; // reading a page out loud right now
const subs = new Set();
const setReading = (v) => {
  if (reading === v) return;
  reading = v;
  subs.forEach((f) => f());
};

export function useReading() {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => reading,
  );
}

export async function speak(text, { page = false } = {}) {
  if (!text) return;
  Speech.stop();
  setReading(false);
  // (on web this check always says yes, so the browser speaks instead)
  const screenReader = Platform.OS !== 'web' && (await AccessibilityInfo.isScreenReaderEnabled().catch(() => false));
  if (screenReader) {
    AccessibilityInfo.announceForAccessibility(text);
    return;
  }
  const done = () => page && setReading(false);
  if (page) setReading(true);
  Speech.speak(text, { language: 'en-US', rate: 1, onDone: done, onStopped: done, onError: done });
}

export function stopSpeaking() {
  Speech.stop();
  setReading(false);
}
