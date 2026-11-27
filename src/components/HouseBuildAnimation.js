import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import COLORS from '../constants/colors';

// A house that builds itself from the ground up:
// ground slab -> brick courses (bottom to top) -> door & windows -> chimney -> roof.
// Built from plain Views so it runs in Expo Go with no extra libraries.

const HOUSE_W = 200; // whole drawing width
const WALL_W = 150;
const COURSES = 5; // rows of bricks
const COURSE_H = 20;
const WALL_H = COURSES * COURSE_H;
const ROOF_W = 190;
const ROOF_H = 70;
const SLAB_H = 10;
const HOUSE_H = ROOF_H + WALL_H + SLAB_H;
const GAP = 3; // mortar between bricks

export default function HouseBuildAnimation({ onFinish }) {
  const slab = useRef(new Animated.Value(0)).current;
  const courses = useRef([...Array(COURSES)].map(() => new Animated.Value(0))).current;
  const door = useRef(new Animated.Value(0)).current;
  const windows = useRef([new Animated.Value(0), new Animated.Value(0)]).current;
  const chimney = useRef(new Animated.Value(0)).current;
  const roof = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const ease = Easing.out(Easing.cubic);
    const grow = (v, duration = 350) =>
      Animated.timing(v, { toValue: 1, duration, easing: ease, useNativeDriver: true });
    const pop = (v) => Animated.spring(v, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true });

    const build = Animated.sequence([
      grow(slab, 400),
      Animated.stagger(160, courses.map((c) => grow(c))), // bottom course first
      Animated.stagger(120, [pop(door), ...windows.map(pop)]),
      grow(chimney, 300),
      Animated.spring(roof, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }),
    ]);
    build.start(({ finished }) => finished && onFinish && onFinish());
    return () => build.stop();
  }, []);

  // helpers that turn a 0 -> 1 value into styles
  const dropIn = (v, from) => ({
    opacity: v,
    transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }],
  });
  const popIn = (v) => ({ opacity: v, transform: [{ scale: v }] });

  return (
    <View style={styles.house}>
      {/* Chimney (drawn before the roof so the roof covers its base) */}
      <Animated.View style={[styles.chimney, dropIn(chimney, 20)]} />

      {/* Roof */}
      <Animated.View style={[styles.roof, dropIn(roof, -80)]} />

      {/* Walls: brick courses, index 0 is the bottom row */}
      <View style={styles.walls}>
        {courses.map((v, i) => (
          <Animated.View key={i} style={[styles.course, dropIn(v, -24)]}>
            {(i % 2 === 0 ? [1, 1, 1] : [0.5, 1, 1, 0.5]).map((size, j) => (
              <View key={j} style={[styles.brick, { flex: size }]} />
            ))}
          </Animated.View>
        ))}

        {/* Windows */}
        {windows.map((v, i) => (
          <Animated.View key={i} style={[styles.window, i === 0 ? { left: 16 } : { right: 16 }, popIn(v)]}>
            <View style={styles.mullionV} />
            <View style={styles.mullionH} />
          </Animated.View>
        ))}

        {/* Door */}
        <Animated.View style={[styles.door, popIn(door)]}>
          <View style={styles.knob} />
        </Animated.View>
      </View>

      {/* Ground slab grows outward from the centre */}
      <Animated.View style={[styles.slab, { transform: [{ scaleX: slab }] }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  house: {
    width: HOUSE_W,
    height: HOUSE_H,
  },
  roof: {
    position: 'absolute',
    top: 0,
    left: (HOUSE_W - ROOF_W) / 2,
    width: 0,
    height: 0,
    borderLeftWidth: ROOF_W / 2,
    borderRightWidth: ROOF_W / 2,
    borderBottomWidth: ROOF_H,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: COLORS.offWhite,
  },
  chimney: {
    position: 'absolute',
    top: 8,
    left: 138,
    width: 20,
    height: 44,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    backgroundColor: COLORS.offWhite,
  },
  walls: {
    position: 'absolute',
    top: ROOF_H,
    left: (HOUSE_W - WALL_W) / 2,
    width: WALL_W,
    height: WALL_H,
    flexDirection: 'column-reverse', // first course sits at the bottom
  },
  course: {
    height: COURSE_H,
    flexDirection: 'row',
    gap: GAP,
    paddingTop: GAP,
  },
  brick: {
    backgroundColor: COLORS.ashGrey,
    borderRadius: 2,
  },
  window: {
    position: 'absolute',
    top: 14,
    width: 34,
    height: 30,
    borderRadius: 4,
    backgroundColor: COLORS.softCyan,
    borderWidth: 2,
    borderColor: COLORS.offWhite,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mullionV: {
    position: 'absolute',
    width: 2,
    height: '100%',
    backgroundColor: COLORS.offWhite,
  },
  mullionH: {
    position: 'absolute',
    height: 2,
    width: '100%',
    backgroundColor: COLORS.offWhite,
  },
  door: {
    position: 'absolute',
    bottom: 0,
    left: (WALL_W - 34) / 2,
    width: 34,
    height: 50,
    borderTopLeftRadius: 17,
    borderTopRightRadius: 17,
    backgroundColor: COLORS.charcoal,
  },
  knob: {
    position: 'absolute',
    right: 6,
    top: 26,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.vermilion,
  },
  slab: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: HOUSE_W,
    height: SLAB_H,
    borderRadius: 3,
    backgroundColor: COLORS.offWhite,
  },
});
