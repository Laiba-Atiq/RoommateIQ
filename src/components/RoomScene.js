import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import COLORS from '../constants/colors';
import useReduceMotion from '../hooks/useReduceMotion';

// "Furnish your room": your quiz answers change this picture as you answer.
//   sleep  -> morning / dusk / night (window, room light, glowing lamp)
//   clean  -> nothing / a neat book / clothes and a cup lying around
//   noise  -> nothing / a speaker with a note / speaker with lots of notes
//   guests -> 0 / 2 / 4 chairs around the rug
//   smoking-> wall sign
//   chores -> rota board / sticky note / broom on the right wall
//   budget -> brass price tag on the left wall
//
// HCI notes
//  - Immediate, visual feedback for every answer (Norman: feedback), so the
//    quiz feels like building something, not filling a form.
//  - Real-world metaphor: your answers are your home (matches the door story).
//  - Nothing here is the only carrier of meaning: the option cards say the
//    same in words, so the picture is a reward, not a requirement.
//  - Reduce motion: items appear without the pop animation.
//
// Positions are in pixels of the 1448 x 1086 source picture and scaled to fit.

const W = 1448;
const H = 1086;
export const ROOM_ASPECT = H / W;

const WOOD = '#B0703F';
const CREAM = '#FFFBF2';
const BUDGET_LABEL = { u15: '< 15k', '15_25': '15–25k', '25_40': '25–40k', '40p': '40k+' };

function Pop({ reduce, style, children }) {
  const v = useRef(new Animated.Value(reduce ? 1 : 0)).current;
  useEffect(() => {
    if (reduce) v.setValue(1);
    else Animated.spring(v, { toValue: 1, friction: 5, tension: 140, useNativeDriver: true }).start();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Animated.View
      pointerEvents="none"
      style={[style, { opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }]}
    >
      {children}
    </Animated.View>
  );
}

export default function RoomScene({ width, answers = {}, full = false }) {
  const reduce = useReduceMotion();
  const s = width / W;
  const height = width * ROOM_ASPECT;
  const ext = full ? 60 : 0; // extra floor under the picture, so the fade sits lower

  // centre an item of `sz` source-pixels at (x, y)
  const at = (x, y, sz, h = sz) => ({
    position: 'absolute',
    left: (x - sz / 2) * s,
    top: (y - h / 2) * s,
    width: sz * s,
    height: h * s,
    alignItems: 'center',
    justifyContent: 'center',
  });
  const icon = (name, sz, color, rot = 0) => (
    <View style={rot ? { transform: [{ rotate: `${rot}deg` }] } : null}>
      <MaterialCommunityIcons name={name} size={sz * s} color={color} />
    </View>
  );

  // ---- lighting: morning (bright, sun) / dusk (orange, lamp half on) / night (dark, lamp on)
  const night = useRef(new Animated.Value(0)).current;
  const dusk = useRef(new Animated.Value(0)).current;
  const bright = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const to = (v, toValue) =>
      Animated.timing(v, { toValue, duration: reduce ? 0 : 450, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    to(night, answers.sleep === 'late' ? 1 : 0);
    to(dusk, answers.sleep === 'mid' ? 1 : 0);
    to(bright, answers.sleep === 'early' ? 1 : 0);
  }, [answers.sleep]); // eslint-disable-line react-hooks/exhaustive-deps
  const lampOn = Animated.add(night, Animated.multiply(dusk, 0.45));

  const { clean, noise, guests, smoking, chores, budget } = answers;

  // Round floor cushions (poufs) for guests: easier to draw well than chairs
  const pouf = (x, y, sz, tone) => {
    const light = tone === 'cream';
    const w = sz * s;
    return (
      <Pop key={`${x}-${y}`} reduce={reduce} style={at(x, y, sz, sz * 0.8)}>
        <View style={{ width: w, height: w * 0.8 }}>
          <View style={{ position: 'absolute', left: '2%', right: '2%', bottom: 0, height: '22%', borderRadius: w, backgroundColor: 'rgba(60,30,20,0.18)' }} />
          <View
            style={{
              position: 'absolute', left: '8%', right: '8%', top: '30%', bottom: '8%',
              borderBottomLeftRadius: w * 0.3, borderBottomRightRadius: w * 0.3, borderTopLeftRadius: w * 0.1, borderTopRightRadius: w * 0.1,
              backgroundColor: light ? '#D9C2AB' : COLORS.deepBurgundy,
            }}
          />
          <View style={{ position: 'absolute', left: '4%', right: '4%', top: '4%', height: '52%', borderRadius: w, backgroundColor: light ? '#F2E3D3' : '#7A2B45' }} />
          <View style={{ position: 'absolute', left: '24%', top: '16%', width: '24%', height: '12%', borderRadius: w, backgroundColor: 'rgba(255,255,255,0.28)' }} />
        </View>
      </Pop>
    );
  };

  const plaque = (key, x, y, sz, name, color = COLORS.deepBurgundy) => (
    <Pop key={key} reduce={reduce} style={at(x, y, sz)}>
      <View style={[styles.plaque, { borderRadius: 18 * s, borderWidth: Math.max(2, 5 * s) }]}>{icon(name, sz * 0.58, color)}</View>
    </Pop>
  );

  return (
    <View
      style={{ width, height: height + ext, borderRadius: full ? 0 : 20, overflow: 'hidden', backgroundColor: COLORS.ashGrey }}
      accessible
      accessibilityRole="image"
      accessibilityLabel="Your room, changing as you answer"
    >
      <Image source={require('../../assets/images/scenes/quiz/room.webp')} style={{ position: 'absolute', left: 0, top: 0, width, height }} contentFit="cover" />
      {full && (
        // the picture's last rows stretched downward = more floor
        <View style={{ position: 'absolute', left: 0, top: height - 1, width, height: ext + 1, overflow: 'hidden' }}>
          <Image
            source={require('../../assets/images/scenes/quiz/room.webp')}
            style={{ position: 'absolute', left: 0, width, height: (ext + 1) * (H / 20), top: -((ext + 1) * (H / 20) - (ext + 1)) }}
            contentFit="fill"
          />
        </View>
      )}

      {/* tidy: spotless = sparkles, tidy = neat desk, relaxed = lived-in mess */}
      {clean === 'spotless' && (
        <>
          <Pop key="sp1" reduce={reduce} style={at(205, 640, 60)}>{icon('shimmer', 60, COLORS.brass)}</Pop>
          <Pop key="sp2" reduce={reduce} style={at(1215, 520, 54)}>{icon('shimmer', 54, COLORS.brass)}</Pop>
          <Pop key="sp3" reduce={reduce} style={at(720, 1000, 62)}>{icon('shimmer', 62, COLORS.brass)}</Pop>
        </>
      )}
      {clean === 'tidy' && (
        <>
          <Pop key="book" reduce={reduce} style={at(1190, 515, 60)}>{icon('book-open-variant', 60, COLORS.deepBurgundy)}</Pop>
          <Pop key="plant" reduce={reduce} style={at(1300, 510, 64)}>{icon('sprout', 64, '#5F8F5A')}</Pop>
        </>
      )}
      {clean === 'relaxed' && (
        <>
          <Pop key="t1" reduce={reduce} style={at(105, 705, 120)}>{icon('tshirt-crew', 120, '#8D8782', -18)}</Pop>
          <Pop key="t2" reduce={reduce} style={at(270, 700, 100)}>{icon('tshirt-crew-outline', 100, '#8D8782', 22)}</Pop>
          <Pop key="pz" reduce={reduce} style={at(185, 805, 92)}>{icon('pizza', 92, '#B9794A', -8)}</Pop>
          <Pop key="cp" reduce={reduce} style={at(335, 795, 58)}>{icon('cup', 58, '#6B5B52', 20)}</Pop>
          <Pop key="cf" reduce={reduce} style={at(1185, 512, 50)}>{icon('coffee', 50, COLORS.deepBurgundy)}</Pop>
          <Pop key="d1" reduce={reduce} style={at(1290, 522, 58)}>{icon('file-document-outline', 58, '#6B5B52', -10)}</Pop>
          <Pop key="d2" reduce={reduce} style={at(1240, 528, 50)}>{icon('file-document-outline', 50, '#8D8782', 14)}</Pop>
        </>
      )}

      {/* noise */}
      {(noise === 'some' || noise === 'lively') && (
        <Pop key={`spk-${noise}`} reduce={reduce} style={at(1330, 505, noise === 'lively' ? 120 : 96)}>
          {icon('speaker', noise === 'lively' ? 120 : 96, '#4A3F3A')}
        </Pop>
      )}
      {noise === 'some' && (
        <Pop key="n1" reduce={reduce} style={at(1250, 410, 56)}>{icon('music-note', 56, COLORS.deepBurgundy)}</Pop>
      )}
      {noise === 'lively' && (
        <>
          <Pop key="n2" reduce={reduce} style={at(1215, 420, 64)}>{icon('music-note', 64, COLORS.deepBurgundy)}</Pop>
          <Pop key="n3" reduce={reduce} style={at(1320, 360, 54)}>{icon('music-note-eighth', 54, COLORS.deepBurgundy)}</Pop>
          <Pop key="n4" reduce={reduce} style={at(1405, 430, 60)}>{icon('music-note', 60, COLORS.deepBurgundy)}</Pop>
        </>
      )}

      {/* guests */}
      {(guests === 'sometimes' || guests === 'often') && [pouf(470, 915, 150, 'burgundy'), pouf(1030, 915, 150, 'cream')]}
      {guests === 'often' && [pouf(590, 960, 170, 'cream'), pouf(905, 960, 170, 'burgundy')]}

      {/* left wall: smoking sign, budget tag */}
      {smoking === 'none' && plaque('sm', 270, 205, 130, 'smoking-off')}
      {smoking === 'outside' && plaque('sm', 270, 205, 130, 'balcony')}
      {smoking === 'smoker' && plaque('sm', 270, 205, 130, 'smoking')}
      {!!budget && (
        <Pop key={`bd-${budget}`} reduce={reduce} style={at(270, 355, 200, 90)}>
          <View style={[styles.tag, { borderRadius: 16 * s }]}>
            <Text style={[styles.tagText, { fontSize: 38 * s }]}>{BUDGET_LABEL[budget]}</Text>
          </View>
        </Pop>
      )}

      {/* right wall: chores */}
      {chores === 'rota' && plaque('ch', 1240, 275, 170, 'calendar-week')}
      {chores === 'flex' && plaque('ch', 1240, 275, 170, 'note-text-outline')}
      {chores === 'cleaner' && plaque('ch', 1240, 275, 170, 'broom')}

      {/* light: morning glow, dusk tint, night tint, window, sun / moon / stars, lamp glow */}
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#FFF1B8', opacity: Animated.multiply(bright, 0.22) }]} />
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#FFB36B', opacity: Animated.multiply(dusk, 0.13) }]} />
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#10153A', opacity: Animated.multiply(night, 0.5) }]} />
      <Animated.View
        pointerEvents="none"
        style={{ position: 'absolute', left: 650 * s, top: 185 * s, width: 210 * s, height: 305 * s, opacity: Animated.multiply(dusk, 0.5) }}
      >
        <LinearGradient colors={['#E8836A', '#F7B27A', '#FFE0A8']} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View
        pointerEvents="none"
        style={{ position: 'absolute', left: 650 * s, top: 185 * s, width: 210 * s, height: 305 * s, backgroundColor: '#10153A', opacity: Animated.multiply(night, 0.9) }}
      />
      <Animated.View pointerEvents="none" style={[at(755, 290, 90), { opacity: bright }]}>{icon('white-balance-sunny', 90, '#FFC83D')}</Animated.View>
      <Animated.View pointerEvents="none" style={[at(785, 270, 64), { opacity: night }]}>{icon('moon-waning-crescent', 64, '#FFF3C4')}</Animated.View>
      <Animated.View pointerEvents="none" style={[at(695, 250, 30), { opacity: night }]}>{icon('star-four-points', 30, '#FFF3C4')}</Animated.View>
      <Animated.View pointerEvents="none" style={[at(815, 380, 24), { opacity: night }]}>{icon('star-four-points', 24, '#FFF3C4')}</Animated.View>
      {[[520, 0.1], [340, 0.12], [190, 0.2]].map(([d, o]) => (
        <Animated.View
          key={d}
          pointerEvents="none"
          style={[at(490, 505, d), { borderRadius: d * s, backgroundColor: '#FFD27A', opacity: Animated.multiply(lampOn, o) }]}
        />
      ))}

      {/* full-bleed: the picture melts into the page */}
      {full && (
        <LinearGradient
          pointerEvents="none"
          colors={['rgba(250, 250, 250, 0)', 'rgba(250, 250, 250, 0.7)', COLORS.offWhite]}
          locations={[0, 0.55, 1]}
          style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: ext + 4 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  chairBack: { position: 'absolute', top: 0, borderRadius: 8, },
  chairSeat: { position: 'absolute', left: 0, right: 0, borderRadius: 8 },
  chairLeg: { position: 'absolute', width: '12%', borderRadius: 3 },
  plaque: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: CREAM,
    borderColor: COLORS.brass,
  },
  tag: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.brass,
  },
  tagText: { fontWeight: '700', color: COLORS.brassInk },
});
