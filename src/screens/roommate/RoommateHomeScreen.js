import { useRef } from 'react';
import { Animated, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/colors';
import TextLink from '../../components/TextLink';
import { getSeekerProfile } from '../../services/seekerProfile';
import { useFavorites } from '../../services/favorites';
import { NOTIFICATIONS, PEOPLE, ROOMS, withScores } from './data/mock';
import Reveal, { RevealContext } from '../../components/Reveal';
import useReduceMotion from '../../hooks/useReduceMotion';
import { useRoommateStore } from './RoommateStore';
import { FeaturedCard, FeaturedPersonCard } from './components/Cards';

// Home: a landing page. A hero with a cosy room photo and a headline, a search bar,
// a Saved shortcut, recommended rooms, compatible roommates and recent activity.
//
// HCI notes
//  - One clear headline and one obvious next step (the search bar), then shortcuts
//    (visibility, minimalist design). Photos do the work, so text stays short.
//  - The bell has a count badge (number + icon, not colour alone).
//  - Search bar and shortcuts are 60+ pt tall, full width (Fitts' law).
//  - Cards show Verified, price and match as icon + words.
const SERIF = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });
const HERO = require('../../../assets/images/rooms/room-hero.jpg');
const LOGO = require('../../../assets/images/roommateiq-logo-brand.png');

export default function RoommateHomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const mine = getSeekerProfile()?.answers ?? {};
  const rooms = ROOMS.slice(0, 3);
  const people = withScores(PEOPLE, mine).slice(0, 3);
  const { unreadNotifications: unread } = useRoommateStore();
  const fav = useFavorites();
  const reduce = useReduceMotion();
  const scrollY = useRef(new Animated.Value(0)).current;
  const contentRef = useRef(null);
  const onScroll = Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true });
  // hero parallax: photo drifts slower than the page, stretches when pulled down; headline fades out
  const imgY = reduce ? 0 : scrollY.interpolate({ inputRange: [-200, 0, 330], outputRange: [-60, 0, 130], extrapolate: 'clamp' });
  const imgScale = reduce ? 1 : scrollY.interpolate({ inputRange: [-200, 0], outputRange: [1.25, 1], extrapolate: 'clamp' });
  const headStyle = reduce ? null : {
    opacity: scrollY.interpolate({ inputRange: [0, 160], outputRange: [1, 0], extrapolate: 'clamp' }),
    transform: [{ translateY: scrollY.interpolate({ inputRange: [0, 160], outputRange: [0, -24], extrapolate: 'clamp' }) }],
  };
  const goSearch = (params) => navigation.navigate('Search', params);

  return (
    <View style={styles.safe}>
      <RevealContext.Provider value={{ scrollY, contentRef }}>
      <Animated.ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
       <View ref={contentRef} collapsable={false}>
        {/* hero */}
        <View style={[styles.hero, { height: 330 + insets.top }]}>
          <Animated.View style={[styles.heroImg, { transform: [{ translateY: imgY }, { scale: imgScale }] }]}>
            <Image source={HERO} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityLabel="A shared student room" />
          </Animated.View>
          <LinearGradient
            pointerEvents="none"
            colors={[COLORS.offWhite, 'rgba(250,250,250,0.85)', 'rgba(250,250,250,0)']}
            locations={[0.2, 0.55, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            pointerEvents="none"
            colors={['rgba(250,250,250,0)', COLORS.offWhite]}
            style={styles.heroFade}
          />

          <View style={[styles.top, { paddingTop: insets.top + 10 }]}>
            <View style={styles.brand}>
              <Image source={LOGO} style={styles.logo} contentFit="contain" accessibilityLabel="RoommateIQ logo" />
              <Text style={styles.brandText}>RoommateIQ</Text>
            </View>
            <Pressable
              onPress={() => navigation.navigate('Notifications')}
              accessibilityRole="button"
              accessibilityLabel={`Notifications, ${unread} new`}
              style={styles.bell}
            >
              <Ionicons name="notifications-outline" size={26} color={COLORS.charcoal} />
              {unread > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{unread}</Text>
                </View>
              )}
            </Pressable>
          </View>

          <Animated.View style={[styles.headline, headStyle]}>
            <Text style={styles.h1} accessibilityRole="header">
              Find your{'\n'}
              <Text style={styles.h1i}>perfect</Text> space
            </Text>
            <Text style={styles.lead}>Discover rooms and compatible roommates.</Text>
          </Animated.View>
        </View>

        {/* search bar */}
        <View style={styles.pad}>
          <Pressable
            onPress={() => goSearch({ tab: 'rooms' })}
            accessibilityRole="search"
            accessibilityLabel="Search by location, area or preferences"
            style={styles.search}
          >
            <Ionicons name="search-outline" size={22} color={COLORS.muted} />
            <Text style={styles.searchText} numberOfLines={1}>Search by location or area</Text>
            <Pressable
              onPress={() => goSearch({ tab: 'rooms', filters: true })}
              accessibilityRole="button"
              accessibilityLabel="Open filters"
              style={styles.filterBtn}
            >
              <Ionicons name="options-outline" size={22} color={COLORS.white} />
            </Pressable>
          </Pressable>

          {/* shortcuts */}
          <View style={styles.shortcuts}>
            {[
              { icon: 'heart-outline', label: 'Saved', count: fav.ids.length, to: 'Favourites' },
            ].map((a) => (
              <Pressable
                key={a.label}
                onPress={() => navigation.navigate(a.to)}
                accessibilityRole="button"
                accessibilityLabel={a.count ? `${a.label}, ${a.count}` : a.label}
                style={({ pressed }) => [styles.shortcut, pressed && styles.pressed]}
              >
                <Ionicons name={a.icon} size={26} color={COLORS.white} />
                <Text style={styles.shortcutText}>{a.label}</Text>
                {a.count > 0 && <Text style={styles.shortcutCount}>{a.count}</Text>}
              </Pressable>
            ))}
          </View>

          {/* featured listings */}
          <View style={[styles.sectionRow, styles.gap]}>
            <Text style={styles.section}>Recommended rooms</Text>
            <TextLink title="See all" onPress={() => goSearch({ tab: 'rooms' })} />
          </View>
          <View style={styles.list}>{rooms.map((r) => <Reveal key={r.id}><FeaturedCard room={r} onPress={() => navigation.navigate('SeekerRoomDetail', { roomId: r.id })} /></Reveal>)}</View>

          {/* people + activity sit in one block */}
          <View style={styles.band}>
          {/* people */}
          <View style={[styles.sectionRow, styles.gap]}>
            <Text style={styles.section}>Compatible roommates</Text>
            <TextLink title="See all" onPress={() => goSearch({ tab: 'people' })} />
          </View>
          <View style={styles.list}>{people.map((p) => <Reveal key={p.id}><FeaturedPersonCard person={p} onPress={() => navigation.navigate('PersonProfile', { personId: p.id })} /></Reveal>)}</View>

          {/* recent activity */}
          <View style={[styles.sectionRow, styles.gap]}>
            <Text style={styles.section}>Recent activity</Text>
            <TextLink title="See all" onPress={() => navigation.navigate('Notifications')} />
          </View>
          <Reveal style={styles.activity}>
            {NOTIFICATIONS.slice(0, 3).map((n, i) => (
              <View key={n.id} style={[styles.actRow, i > 0 && styles.actDivider]}>
                <Ionicons name={n.icon} size={22} color={COLORS.deepBurgundy} />
                <Text style={styles.actText} numberOfLines={1}>{n.text}</Text>
                <Text style={styles.actTime}>{n.time}</Text>
              </View>
            ))}
          </Reveal>
          </View>
        </View>
       </View>
      </Animated.ScrollView>
      </RevealContext.Provider>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { paddingBottom: 100 },
  pad: { paddingHorizontal: 24 },
  hero: { backgroundColor: COLORS.offWhite, overflow: 'hidden' },
  heroImg: { position: 'absolute', right: 0, top: 0, width: '72%', height: '100%' },
  heroFade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 90 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 60, height: 51 },
  brandText: { fontSize: 22, fontWeight: '700', color: COLORS.deepBurgundy },
  bell: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.85)' },
  badge: { position: 'absolute', top: 2, right: 0, minWidth: 18, height: 18, paddingHorizontal: 4, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.vermilion, borderWidth: 2, borderColor: COLORS.white },
  badgeText: { fontSize: 10, fontWeight: '700', color: COLORS.white },
  headline: { position: 'absolute', left: 24, bottom: 56, width: '70%' },
  h1: { fontSize: 38, lineHeight: 44, fontWeight: '700', color: COLORS.charcoal },
  h1i: { fontFamily: SERIF, fontStyle: 'italic', color: COLORS.deepBurgundy },
  lead: { marginTop: 8, fontSize: 15, lineHeight: 21, color: COLORS.muted },
  search: { marginTop: -26, minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 18, paddingRight: 8, borderRadius: 30, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.ashGrey, shadowColor: COLORS.charcoal, shadowOpacity: 0.1, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 4 },
  searchText: { flex: 1, fontSize: 15, color: COLORS.muted },
  filterBtn: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.deepBurgundy },
  gap: { marginTop: 24 },
  band: { marginTop: 28, marginHorizontal: -24, paddingHorizontal: 24, paddingTop: 4, paddingBottom: 28 },
  section: { fontSize: 20, fontWeight: '700', color: COLORS.charcoal },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  shortcuts: { flexDirection: 'row', gap: 10, marginTop: 20 },
  shortcut: { flex: 1, minHeight: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderRadius: 18, backgroundColor: COLORS.deepBurgundy },
  shortcutText: { fontSize: 16, fontWeight: '700', color: COLORS.white },
  shortcutCount: { minWidth: 22, paddingHorizontal: 6, borderRadius: 11, textAlign: 'center', overflow: 'hidden', fontSize: 12, fontWeight: '700', lineHeight: 22, color: COLORS.charcoal, backgroundColor: COLORS.softCyan },
  activity: { marginTop: 12, borderRadius: 18, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.ashGrey },
  actRow: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16 },
  actDivider: { borderTopWidth: 1, borderTopColor: COLORS.ashGrey },
  actText: { flex: 1, fontSize: 15, color: COLORS.charcoal },
  actTime: { fontSize: 13, color: COLORS.muted },
  pressed: { backgroundColor: COLORS.burgundyPressed },
  list: { gap: 14, marginTop: 12 },
});
