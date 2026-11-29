import { useEffect, useState } from 'react';
import { getCurrentUser } from './auth';
import { getSeekerProfile } from './seekerProfile';
import { useHomeownerStore } from '../screens/homeowner/HomeownerStore';

// Profile and settings for the Settings, Language and Edit profile pages, the same pages for
// both users (consistency). Homeowners keep theirs in the homeowner store; room seekers get this
// small in-memory store until there is a backend. useAccount() picks the right one.
let seeker = null;
const listeners = new Set();

const fresh = () => {
  const u = getCurrentUser() ?? {};
  return {
    profile: {
      name: u.name ?? 'You',
      email: u.email ?? '',
      phone: '',
      city: u.city ?? getSeekerProfile()?.place ?? '',
      about: '',
      age: u.age ? String(u.age) : '',
      gender: u.gender ?? '',
    },
    settings: {
      notifications: { messages: true, matches: true, bookings: true, maintenance: true, offers: false },
      privacy: { showPhone: false, showInSearch: true, shareUsage: false },
      language: 'English',
    },
  };
};
const current = () => {
  const email = getCurrentUser()?.email ?? '';
  if (!seeker || seeker.profile.email !== email) seeker = fresh();
  return seeker;
};
const emit = () => listeners.forEach((fn) => fn());

function useSeekerAccount() {
  const [, tick] = useState(0);
  useEffect(() => {
    const fn = () => tick((n) => n + 1);
    listeners.add(fn);
    return () => listeners.delete(fn);
  }, []);
  const s = current();
  return {
    profile: s.profile,
    settings: s.settings,
    updateProfile: (changes) => {
      seeker = { ...s, profile: { ...s.profile, ...changes } };
      emit();
    },
    // updateSetting('notifications', 'messages', false) or updateSetting('language', null, 'Urdu')
    updateSetting: (group, key, value) => {
      seeker = { ...s, settings: { ...s.settings, [group]: key == null ? value : { ...s.settings[group], [key]: value } } };
      emit();
    },
  };
}

export function useAccount() {
  const owner = useHomeownerStore();
  const mine = useSeekerAccount();
  return owner ? { ...owner, isOwner: true } : { ...mine, isOwner: false };
}
