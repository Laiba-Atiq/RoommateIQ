import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import useReduceMotion from '../../../hooks/useReduceMotion';

// Background for the Home hero: no coloured sky block, just a few soft, photo-real
// clouds (lightly tinted soft cyan) drifting slowly across the page colour, so the
// hero flows straight into the rest of the screen and sits with the room photos. Decorative only (no touches, hidden
// from screen readers). Reduce motion: the clouds stay still.

// three different clouds cut out of one sky photo, tinted soft cyan (360 px wide each)
const CLOUDS = [
  { src: require('../../../../assets/images/scenes/clouds/cloud-b.png'), ratio: 104 / 360, start: 0.1, duration: 48000, top: 54, width: 170 },
  { src: require('../../../../assets/images/scenes/clouds/cloud-a.png'), ratio: 136 / 360, start: 0.55, duration: 62000, top: 96, width: 120 },
  { src: require('../../../../assets/images/scenes/clouds/cloud-c.png'), ratio: 164 / 360, start: 0.85, duration: 40000, top: 120, width: 140 },
];

function Cloud({ x, top, width, ratio, src }) {
  return (
    <Animated.View style={[styles.cloud, { top, width, height: width * ratio, transform: [{ translateX: x }] }]}>
      <Image source={src} style={StyleSheet.absoluteFill} contentFit="contain" />
    </Animated.View>
  );
}

export default function HeroSky({ topInset = 0 }) {
  const reduce = useReduceMotion();
  const [width, setWidth] = useState(0);
  const values = useRef(CLOUDS.map((c) => new Animated.Value(c.start))).current;

  useEffect(() => {
    if (reduce) return undefined;
    let alive = true;
    values.forEach((v, i) => {
      const { duration } = CLOUDS[i];
      v.stopAnimation((from) => {
        Animated.timing(v, { toValue: 1, duration: duration * (1 - from), easing: Easing.linear, useNativeDriver: true }).start(({ finished }) => {
          if (!finished || !alive) return;
          v.setValue(0);
          Animated.loop(Animated.timing(v, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true })).start();
        });
      });
    });
    return () => { alive = false; values.forEach((v) => v.stopAnimation()); };
  }, [reduce]);

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFill}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      {width > 0 && CLOUDS.map((c, i) => (
        <Cloud
          key={i}
          top={topInset + c.top}
          width={c.width}
          ratio={c.ratio}
          src={c.src}
          x={values[i].interpolate({ inputRange: [0, 1], outputRange: [-c.width, width + 20] })}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  cloud: { position: 'absolute', left: 0 },
});
