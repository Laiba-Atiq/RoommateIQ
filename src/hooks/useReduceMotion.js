import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

// True when the user has turned on "Reduce motion" in their phone settings.
// Screens use it to skip or pause animations (universal design: users who find
// movement distracting or overwhelming, e.g. some autistic or vestibular users).
export default function useReduceMotion() {
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled?.()
      .then((value) => mounted && setReduce(!!value))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', setReduce);
    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, []);

  return reduce;
}
