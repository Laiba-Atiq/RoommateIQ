import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import useReduceMotion from '../hooks/useReduceMotion';

// BlurText (after React Bits' BlurText, "blur" effect, rebuilt for React Native).
// Each word drops in from the top, blurred and see-through, then comes into
// focus, one after another. Same keyframes as the original:
//   start  blur 10, opacity 0,   y = -distance
//   middle blur 5,  opacity 0.5, y = +distance / 10
//   end    sharp,   opacity 1,   y = 0
// React Native can't blur text on every phone, so the blur is a soft glowing
// copy of the word (a wide text shadow) that fades out as the sharp word fades in.
//
// Screen readers read the whole sentence once, not word by word.
// Reduce motion: the text is shown straight away.
export default function BlurText({
  text = '',
  play = true, // start when true (like trigger="load"; flip it to start later)
  delay = 200, // ms between words
  stepDuration = 0.35, // seconds per step (two steps per word)
  blur = 10,
  distance = 50,
  style,
  onAnimationComplete,
}) {
  const reduce = useReduceMotion();
  const words = useMemo(() => text.split(' ').filter(Boolean), [text]);
  const values = useRef(words.map(() => new Animated.Value(0))).current;
  const flat = StyleSheet.flatten(style) || {};
  const color = flat.color ?? '#FAFAFA';

  useEffect(() => {
    if (!play) return;
    if (reduce) {
      values.forEach((v) => v.setValue(1));
      onAnimationComplete?.();
      return;
    }
    const anims = values.map((v, i) =>
      Animated.timing(v, {
        toValue: 1,
        duration: stepDuration * 2000,
        delay: i * delay,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
        useNativeDriver: true,
      })
    );
    Animated.parallel(anims).start(({ finished }) => finished && onAnimationComplete?.());
  }, [play, reduce]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View style={[styles.row, { marginTop: flat.marginTop }]} accessible accessibilityRole="text" accessibilityLabel={text}>
      {words.map((w, i) => {
        const t = values[i];
        return (
          <Animated.View
            key={`${w}-${i}`}
            importantForAccessibility="no-hide-descendants"
            style={{
              opacity: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 0.5, 1] }),
              transform: [{ translateY: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [-distance, distance / 10, 0] }) }],
            }}
          >
            {/* the soft, out-of-focus copy */}
            <Animated.Text
              style={[
                style,
                styles.layer,
                {
                  color: 'rgba(250,250,250,0.35)',
                  textShadowColor: color,
                  textShadowRadius: blur,
                  textShadowOffset: { width: 0, height: 0 },
                  opacity: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0.8, 0] }),
                },
              ]}
            >
              {w}
            </Animated.Text>
            {/* the sharp word, coming into focus */}
            <Animated.Text style={[style, styles.word, { opacity: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 0.4, 1] }) }]}>
              {w}
            </Animated.Text>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 4 },
  layer: { position: 'absolute', top: 0, left: 0, marginTop: 0 },
  word: { marginTop: 0 },
});
