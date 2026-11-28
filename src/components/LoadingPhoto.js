import { useEffect, useRef, useState } from 'react';
import { Animated, Image, StyleSheet, View } from 'react-native';
import COLORS from '../constants/colors';

const LOGO = require('../../assets/images/placeholder-logo.png');
const HOLD_MS = 1500;
const FADE_MS = 250;

// Photos that already came in this session: going back to a screen shows them
// straight away instead of making you wait again.
const seen = new Set();

// Only some photos take a moment, like on a real connection (about half,
// mixed across rooms and people on both sides).
const SLOW = new Set([
  // homeowner rooms
  'Cozy Shared Room', 'Rooftop Room, Johar Town', 'Budget Bunk Room near UET',
  // rooms to rent
  'Quiet room in DHA', 'Cosy room in Gulshan', 'Room with a balcony',
  // people
  'Usman Tariq', 'Zainab Ali', 'Sara Ahmed', 'Imran Malik',
  'Hamza R.', 'Mina Q.', 'Imran Butt', 'Faisal Mehmood', 'Rabia Siddiqui',
]);
export const isSlow = (key = '') => SLOW.has(key);

// A photo that shows the faded RoommateIQ logo on grey while it loads, then
// fades the real picture in. Slow photos hold the placeholder for ~1.5 s.
// Fills its parent (the parent sets the size, shape and overflow).
export default function LoadingPhoto({ source, photoKey, accessibilityLabel, decorative = false }) {
  const key = photoKey ?? '';
  const slow = isSlow(key) && !seen.has(key);
  const [loaded, setLoaded] = useState(false);
  const [held, setHeld] = useState(!slow);
  const fade = useRef(new Animated.Value(slow ? 0 : 1)).current;

  useEffect(() => {
    if (!slow) return undefined;
    const t = setTimeout(() => setHeld(true), HOLD_MS);
    return () => clearTimeout(t);
  }, [slow]);

  const ready = loaded && held;
  useEffect(() => {
    if (!ready) return;
    seen.add(key);
    Animated.timing(fade, { toValue: 1, duration: FADE_MS, useNativeDriver: true }).start();
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View
      style={styles.fill}
      accessible={!decorative}
      accessibilityLabel={decorative ? undefined : ready ? accessibilityLabel : `${accessibilityLabel}, loading`}
      importantForAccessibility={decorative ? 'no-hide-descendants' : 'auto'}
    >
      {!ready && (
        <View style={[styles.fill, styles.placeholder]}>
          <Image source={LOGO} style={styles.logo} resizeMode="contain" />
        </View>
      )}
      <Animated.Image source={source} style={[styles.fill, { opacity: fade }]} resizeMode="cover" onLoad={() => setLoaded(true)} />
    </View>
  );
}

const styles = StyleSheet.create({
  // explicit size: on web the picture's own size would otherwise win
  fill: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  placeholder: { backgroundColor: COLORS.ashGrey, alignItems: 'center', justifyContent: 'center' },
  logo: { width: '55%', height: '55%', maxWidth: 160, maxHeight: 136 },
});
