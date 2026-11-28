import { Animated, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import COLORS from '../constants/colors';

// Small animated icons for the Welcome buttons. Each takes `progress`
// (Animated.Value, 0 = resting, 1 = finished) and plays when it's tapped.
//
// HCI notes
//  - Real-world metaphors (Mandel: "use real-world metaphors"): logging in is
//    coming back home through your door; creating an account is unlocking your
//    new place.
//  - The animation IS the feedback that the tap worked (Norman: feedback),
//    and it's short (~0.4 s, overlapping the screen change) so it doesn't slow people down.
//  - Only 2D moves (translate / scale / opacity) are used. 3D turns
//    (rotateX / rotateY + perspective) render differently on Android, iOS and
//    web at this tiny size, so the "turning" is faked by squashing instead.

const DOOR_W = 16; // door panel width (inside the 20 px frame with 2 px borders)
const DOOR_H = 25; // door panel height

// ---------- Door (Log in) ----------
// A door in its frame swings open on its left hinge and warm light spills out.
// The swing: the door gets narrower while its left (hinge) edge stays put,
// and it darkens as it turns away from the light.
//
// Every part is a sibling with an exact position. No overflow:hidden and no
// nested absolute-fill: Android was hiding the door panel when it was clipped
// inside the rounded frame.
export function DoorIcon({ progress, color = COLORS.deepBurgundy, background = COLORS.offWhite }) {
  const OPEN = 0.16; // how much of the door's width is still seen when fully open
  const narrow = progress.interpolate({ inputRange: [0, 1], outputRange: [1, OPEN] });
  // keep the hinge (left edge) fixed while scaling from the centre
  const hinge = progress.interpolate({ inputRange: [0, 1], outputRange: [0, -(1 - OPEN) * (DOOR_W / 2)] });
  const shade = progress.interpolate({ inputRange: [0, 1], outputRange: [0, 0.45] });
  const knob = progress.interpolate({ inputRange: [0, 0.5], outputRange: [1, 0], extrapolate: 'clamp' });
  const glow = progress.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0, 0.7, 1] });
  const spillScale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.25] });
  const spillFade = progress.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0, 0.25, 0.35] });
  const swing = { transform: [{ translateX: hinge }, { scaleX: narrow }] };

  return (
    <View style={door.box}>
      {/* light spilling out in front of the doorway */}
      <Animated.View style={[door.spill, { opacity: spillFade, transform: [{ scale: spillScale }] }]} />
      {/* the room behind the door, lit up */}
      <Animated.View style={[door.opening, { backgroundColor: COLORS.warmLight, opacity: glow }]} />
      {/* the door itself, hinged on the left */}
      <Animated.View style={[door.opening, { backgroundColor: color }, swing]} />
      <Animated.View style={[door.opening, { backgroundColor: '#000', opacity: shade }, swing]} />
      <Animated.View style={[door.knob, { backgroundColor: background, opacity: knob }]} />
      {/* frame and step drawn last so they sit on top */}
      <View style={[door.frame, { borderColor: color }]} />
      <View style={[door.step, { backgroundColor: color }]} />
    </View>
  );
}

const door = StyleSheet.create({
  box: {
    width: 26,
    height: 30,
  },
  spill: {
    position: 'absolute',
    left: -2,
    top: 21,
    width: 30,
    height: 10,
    borderRadius: 15,
    backgroundColor: COLORS.warmLight,
  },
  opening: {
    position: 'absolute',
    left: 5,
    top: 3,
    width: DOOR_W,
    height: DOOR_H,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
  },
  knob: {
    position: 'absolute',
    left: 16,
    top: 14,
    width: 3.5,
    height: 3.5,
    borderRadius: 2,
  },
  frame: {
    position: 'absolute',
    left: 3,
    top: 1,
    width: 20,
    height: 27,
    borderWidth: 2,
    borderBottomWidth: 0,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  step: {
    position: 'absolute',
    left: 0,
    top: 27.5,
    width: 26,
    height: 2.5,
    borderRadius: 1.5,
  },
});

// ---------- Lock (Create account) ----------
// A closed padlock gives a quick wiggle, then springs open: your new place is
// unlocked. Timed to finish opening before the next screen slides in.
export function LockIcon({ progress, color = COLORS.white }) {
  const wiggle = progress.interpolate({
    inputRange: [0, 0.08, 0.16, 0.24, 0.3, 1],
    outputRange: ['0deg', '-10deg', '10deg', '-6deg', '0deg', '0deg'],
  });
  const closed = progress.interpolate({ inputRange: [0, 0.3, 0.38, 1], outputRange: [1, 1, 0, 0] });
  const open = progress.interpolate({ inputRange: [0, 0.3, 0.38, 1], outputRange: [0, 0, 1, 1] });
  const pop = progress.interpolate({ inputRange: [0, 0.32, 0.48, 0.62, 1], outputRange: [1, 1, 1.2, 1, 1] });

  return (
    <Animated.View style={[lock.box, { transform: [{ rotate: wiggle }, { scale: pop }] }]}>
      <Animated.View style={[lock.layer, { opacity: closed }]}>
        <MaterialCommunityIcons name="lock" size={26} color={color} />
      </Animated.View>
      <Animated.View style={[lock.layer, { opacity: open }]}>
        <MaterialCommunityIcons name="lock-open-variant" size={26} color={color} />
      </Animated.View>
    </Animated.View>
  );
}

const lock = StyleSheet.create({
  box: {
    width: 26,
    height: 26,
  },
  layer: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
});
