import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Path, Polygon, Rect } from 'react-native-svg';
import COLORS from '../constants/colors';

// The RoommateIQ house (same shape as the logo) building itself up:
//   1. the roof line draws from both bottom corners up to the peak
//   2. the chimney rises out of the roof
//   3. the four windows light up one by one
//   4. the two roommates move in (grey + cyan, like the logo)
// Drawn with react-native-svg, which is included in Expo Go.

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedRect = Animated.createAnimatedComponent(Rect);

// All coordinates are in the logo's own space and scaled by the viewBox.
const VIEWBOX = '210 225 910 815';
const WIDTH = 250;
const HEIGHT = (WIDTH * 815) / 910;

const ROOF_STROKE = 88;
const ROOF_LEN = 800; // a little more than each half's real length (~790)
const ROOF_LEFT = 'M265 860 L265 610 Q265 548 318 508 L598 302 Q632 278 665 278';
const ROOF_RIGHT = 'M1065 860 L1065 610 Q1065 548 1012 508 L732 302 Q698 278 665 278';

const CHIMNEY_TOP = 280;
const CHIMNEY_BOTTOM = 600; // hidden under the roof by the clip below

const WINDOWS = [
  [592, 442],
  [672, 442],
  [592, 522],
  [672, 522],
];
const WINDOW_SIZE = 70;

// Body of the left figure; the right one is its mirror image.
const BODY_LEFT =
  'M258 1025 C300 900 400 825 500 825 C590 825 650 900 665 990 ' +
  'C620 920 560 895 500 895 C430 895 390 950 370 1025 Z';
const BODY_RIGHT =
  'M1072 1025 C1030 900 930 825 830 825 C740 825 680 900 665 990 ' +
  'C710 920 770 895 830 895 C900 895 940 950 960 1025 Z';

function Figure({ head, body, color }) {
  return (
    <Svg width={WIDTH} height={HEIGHT} viewBox={VIEWBOX} style={StyleSheet.absoluteFill}>
      <Circle cx={head} cy={722} r={95} fill={color} />
      <Path d={body} fill={color} />
    </Svg>
  );
}

export default function HouseBuildAnimation({ onFinish }) {
  const roof = useRef(new Animated.Value(0)).current;
  const chimney = useRef(new Animated.Value(0)).current;
  const windows = useRef(WINDOWS.map(() => new Animated.Value(0))).current;
  const people = useRef([new Animated.Value(0), new Animated.Value(0)]).current;

  useEffect(() => {
    const build = Animated.sequence([
      Animated.timing(roof, {
        toValue: 1,
        duration: 1300,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: false, // SVG stroke props can't use the native driver
      }),
      Animated.timing(chimney, {
        toValue: 1,
        duration: 350,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.stagger(
        110,
        windows.map((w) => Animated.timing(w, { toValue: 1, duration: 260, useNativeDriver: false }))
      ),
      Animated.stagger(
        180,
        people.map((p) => Animated.spring(p, { toValue: 1, friction: 6, tension: 70, useNativeDriver: true }))
      ),
    ]);
    build.start(({ finished }) => finished && onFinish && onFinish());
    return () => build.stop();
  }, []);

  const dashOffset = roof.interpolate({ inputRange: [0, 1], outputRange: [ROOF_LEN, 0] });
  const chimneyY = chimney.interpolate({ inputRange: [0, 1], outputRange: [CHIMNEY_BOTTOM, CHIMNEY_TOP] });

  const moveIn = (v) => ({
    opacity: v,
    transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }],
  });

  return (
    <View style={styles.box}>
      <Svg width={WIDTH} height={HEIGHT} viewBox={VIEWBOX} style={StyleSheet.absoluteFill}>
        <Defs>
          {/* Only the part of the chimney above the roof line is visible */}
          <ClipPath id="aboveRoof">
            <Polygon points="860,150 1110,150 1110,600 1040,545 1012,508 860,397" />
          </ClipPath>
        </Defs>

        {/* Chimney grows up out of the roof */}
        <AnimatedRect
          x={905}
          y={chimneyY}
          width={135}
          height={chimney.interpolate({
            inputRange: [0, 1],
            outputRange: [0, CHIMNEY_BOTTOM - CHIMNEY_TOP],
          })}
          rx={24}
          fill={COLORS.offWhite}
          clipPath="url(#aboveRoof)"
        />

        {/* Roof: both halves draw upward and meet at the peak */}
        {[ROOF_LEFT, ROOF_RIGHT].map((d) => (
          <AnimatedPath
            key={d}
            d={d}
            stroke={COLORS.offWhite}
            strokeWidth={ROOF_STROKE}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            strokeDasharray={[ROOF_LEN, ROOF_LEN]}
            strokeDashoffset={dashOffset}
          />
        ))}

        {/* Windows */}
        {WINDOWS.map(([x, y], i) => (
          <AnimatedRect
            key={i}
            x={x}
            y={y}
            width={WINDOW_SIZE}
            height={WINDOW_SIZE}
            rx={16}
            fill={COLORS.offWhite}
            opacity={windows[i]}
          />
        ))}
      </Svg>

      {/* Roommates move in */}
      <Animated.View style={[StyleSheet.absoluteFill, moveIn(people[0])]}>
        <Figure head={505} body={BODY_LEFT} color={COLORS.ashGrey} />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, moveIn(people[1])]}>
        <Figure head={825} body={BODY_RIGHT} color={COLORS.softCyan} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: WIDTH,
    height: HEIGHT,
  },
});
