import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import COLORS from '../constants/colors';
import useReduceMotion from '../hooks/useReduceMotion';

// The front door at the top of the Log in and Sign up screens.
//
//  name      text engraved on the brass nameplate (live, as the user types)
//  subtitle  optional second, smaller engraved line (e.g. "Lahore · Student")
//  lock      null | 'open' | 'closed': brass padlock hanging from the handle;
//            it pops shut when it changes to 'closed'
//  aim       'plate' | 'lock': what the close-up camera looks at
//  compact   true while typing: the scene gets shorter and the "camera" moves in
//            on the nameplate (or padlock), so the door stays visible above
//            the keyboard
//  open      true -> the door-opening GIF plays, then is swapped for a still of
//            the open door, so it stays open even on phones that loop GIFs
//  rattle    bump this number to make the door rattle (wrong / missing details)
//  onOpened  called when the door has finished opening
//
// HCI notes
//  - Real-world metaphor (Mandel): your name on your own door; logging in is
//    the door opening for you. Continues the door from the Welcome button.
//  - Instant feedback while typing (Norman: feedback), and the close-up keeps
//    that feedback visible even with the keyboard up (visibility).
//  - The picture fades into the app's Off White, so picture and form read as
//    one page, not two pieces (Gestalt continuity), in the brand palette.
//  - A wrong attempt rattles the locked door, always paired with a written
//    message under the field (motion is never the only signal).
//  - Reduce motion: no rattle, the camera cuts instead of gliding.

// GIF is 439 × 379. Blank nameplate on the closed door, in GIF pixels.
const GIF_W = 439;
const GIF_H = 379;
const PLATE = { x1: 180, y1: 111, x2: 258, y2: 136 };
const LOCK = { x: 272, y: 197, size: 22 }; // padlock hanging under the lever handle (top-centre)
const AIMS = {
  plate: { x: (PLATE.x1 + PLATE.x2) / 2, y: (PLATE.y1 + PLATE.y2) / 2 },
  lock: { x: 250, y: LOCK.y + 4 },
};
const OPEN_MS = 5 * 180; // door-opening.gif: 5 frames × 180 ms, closed -> open
const ZOOM = 1.7; // close-up while typing

const ENGRAVE_FONT = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });

export const sceneHeightFor = (width) => width * (GIF_H / GIF_W);

export default function DoorScene({
  width,
  compactHeight,
  compact = false,
  name,
  subtitle,
  lock = null,
  aim = 'plate',
  open = false,
  rattle = 0,
  onOpened,
}) {
  const reduceMotion = useReduceMotion();
  const focus = useRef(new Animated.Value(compact ? 1 : 0)).current; // 0 full view, 1 close-up
  const shake = useRef(new Animated.Value(0)).current;
  const nameIn = useRef(new Animated.Value(name ? 1 : 0)).current;
  const plateOut = useRef(new Animated.Value(1)).current;
  const aimAt = useRef(new Animated.Value(aim === 'lock' ? 1 : 0)).current; // 0 plate, 1 lock
  const lockPop = useRef(new Animated.Value(1)).current;
  // 'closed' -> 'opening' (GIF playing) -> 'open' (still of the open door)
  const [phase, setPhase] = useState('closed');

  const imgW = width;
  const imgH = sceneHeightFor(width);
  const s = imgW / GIF_W; // GIF px -> screen px

  // Close-up: move the aim point to the middle of the shorter scene and zoom in.
  // RN applies transforms about the view centre: p' = c + t + k (p - c)
  const cx = imgW / 2;
  const cy = imgH / 2;
  const shiftFor = (pt) => ({
    x: width / 2 - cx - ZOOM * (pt.x * s - cx),
    y: compactHeight * 0.5 - cy - ZOOM * (pt.y * s - cy),
  });
  const toPlate = shiftFor(AIMS.plate);
  const toLock = shiftFor(AIMS.lock);

  useEffect(() => {
    Animated.timing(aimAt, {
      toValue: aim === 'lock' ? 1 : 0,
      duration: reduceMotion ? 0 : 380,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [aim]); // eslint-disable-line react-hooks/exhaustive-deps

  // Padlock pops when it clicks shut
  useEffect(() => {
    if (lock !== 'closed' || reduceMotion) return;
    lockPop.setValue(1.35);
    Animated.spring(lockPop, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }).start();
  }, [lock]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    Animated.timing(focus, {
      toValue: compact ? 1 : 0,
      duration: reduceMotion ? 0 : 320,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false, // animates the scene height too
    }).start();
  }, [compact]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    Animated.timing(nameIn, { toValue: name ? 1 : 0, duration: 180, useNativeDriver: true }).start();
  }, [!!name]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) {
      setPhase('closed');
      plateOut.setValue(1);
      return;
    }
    // The plate swings away with the door, so the engraving fades straight away
    Animated.timing(plateOut, { toValue: 0, duration: 120, useNativeDriver: true }).start();
    setPhase('opening');
    // Swap to the still just before the GIF would start over (some Android/iOS
    // decoders loop GIFs forever), so the door stops and stays open.
    const stop = setTimeout(() => setPhase('open'), OPEN_MS - 60);
    const done = setTimeout(() => onOpened?.(), OPEN_MS + 150);
    return () => {
      clearTimeout(stop);
      clearTimeout(done);
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!rattle || reduceMotion) return;
    const step = (v) => Animated.timing(shake, { toValue: v, duration: 45, useNativeDriver: true });
    Animated.sequence([step(-7), step(7), step(-5), step(5), step(-2), step(0)]).start();
  }, [rattle]); // eslint-disable-line react-hooks/exhaustive-deps

  const height = focus.interpolate({ inputRange: [0, 1], outputRange: [imgH, compactHeight] });
  const shift = (a, b) => Animated.multiply(focus, aimAt.interpolate({ inputRange: [0, 1], outputRange: [a, b] }));
  const camera = {
    transform: [
      { translateX: shift(toPlate.x, toLock.x) },
      { translateY: shift(toPlate.y, toLock.y) },
      { scale: focus.interpolate({ inputRange: [0, 1], outputRange: [1, ZOOM] }) },
    ],
  };

  // Engraving size: shrink long names so they always fit on the plate
  const plateW = (PLATE.x2 - PLATE.x1) * s;
  const plateH = (PLATE.y2 - PLATE.y1) * s;
  const chars = Math.max((name || 'Your name').length, 4);
  const fontSize = Math.max(6, Math.min(plateH * 0.48, (plateW * 0.88) / (chars * 0.68)));

  const subSize = Math.max(5, Math.min(plateH * 0.3, (plateW * 0.86) / (Math.max((subtitle || '').length, 6) * 0.58)));
  const mainSize = subtitle ? Math.min(fontSize, plateH * 0.42) : fontSize;
  const lockPx = LOCK.size * s;

  const label =
    (name ? `Your front door. The nameplate reads ${name}${subtitle ? `, ${subtitle}` : ''}.` : 'Your front door with a blank nameplate.') +
    (lock ? (lock === 'closed' ? ' The padlock is locked.' : ' The padlock is open.') : '');

  return (
    <Animated.View style={{ width, height, overflow: 'hidden' }} accessible accessibilityRole="image" accessibilityLabel={label}>
      <Animated.View style={[{ width: imgW, height: imgH }, camera]}>
        <Animated.View style={[styles.fill, { transform: [{ translateX: shake }] }]}>
          {/* closed door (still) */}
          <Image source={require('../../assets/animations/door-closed-frame.gif')} style={styles.fill} contentFit="cover" />
          {/* the door opening: GIF, only while it plays */}
          {phase === 'opening' && (
            <Image
              source={require('../../assets/animations/door-opening.gif')}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              autoplay
            />
          )}
          {/* open door (still): always loaded, shown once the GIF has finished */}
          <Image
            source={require('../../assets/animations/door-open-frame.gif')}
            style={[StyleSheet.absoluteFill, { opacity: phase === 'open' ? 1 : 0 }]}
            contentFit="cover"
          />

          {/* Text engraved on the brass plate */}
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: PLATE.x1 * s,
              top: PLATE.y1 * s,
              width: plateW,
              height: plateH,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: plateOut,
            }}
          >
            <Animated.Text numberOfLines={1} style={[styles.engraving, { fontSize: mainSize, opacity: nameIn }]}>
              {name}
            </Animated.Text>
            {!!subtitle && !!name && (
              <Text numberOfLines={1} style={[styles.engraving, styles.subline, { fontSize: subSize }]}>
                {subtitle}
              </Text>
            )}
            <Animated.Text
              numberOfLines={1}
              style={[
                styles.engraving,
                styles.hint,
                { fontSize, position: 'absolute', opacity: Animated.multiply(nameIn.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }), 0.45) },
              ]}
            >
              Your name
            </Animated.Text>
          </Animated.View>

          {/* Brass padlock hanging from the handle */}
          {lock && (
            <Animated.View
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: LOCK.x * s - lockPx / 2,
                top: LOCK.y * s,
                width: lockPx,
                height: lockPx,
                opacity: plateOut,
                transform: [{ scale: lockPop }],
              }}
            >
              <MaterialCommunityIcons
                name={lock === 'closed' ? 'lock' : 'lock-open-variant'}
                size={lockPx}
                color={COLORS.brass}
                style={styles.padlock}
              />
            </Animated.View>
          )}
        </Animated.View>
      </Animated.View>

      {/* soft fade into the app's Off White, so the picture and form read as one page */}
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(250, 250, 250, 0)', 'rgba(250, 250, 250, 0.85)', COLORS.offWhite]}
        locations={[0, 0.7, 1]}
        style={styles.fade}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: {
    width: '100%',
    height: '100%',
  },
  fade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 64,
  },
  engraving: {
    fontFamily: ENGRAVE_FONT,
    fontWeight: '700',
    letterSpacing: 0.3,
    color: COLORS.brassInk,
    textShadowColor: 'rgba(255, 236, 190, 0.8)',
    textShadowOffset: { width: 0, height: 0.6 },
    textShadowRadius: 0.5,
  },
  hint: {
    fontStyle: 'italic',
    fontWeight: '400',
  },
  subline: {
    fontWeight: '400',
    letterSpacing: 0.2,
    marginTop: -1,
  },
  padlock: {
    textShadowColor: 'rgba(60, 30, 10, 0.55)',
    textShadowOffset: { width: 0, height: 0.8 },
    textShadowRadius: 1.2,
  },
});
