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
import HouseHero from './components/HouseHero';
import HeroSky from './components/HeroSky';

const HOUSE_W = 290;
const HOUSE_H = Math.round(HOUSE_W * (400 / 650));

// Home: a landing page. A hero with a looping house animation (tap it
// to discover rooms) and a headline, a search bar,
// a Saved heart in the header, recommended rooms, compatible roommates and recent activity.
//
// HCI notes
//  - One clear headline and one obvious next step (the search bar); Saved is a header icon
//    (visibility, minimalist design). Photos do the work, so text stays short.
//  - The bell has a count badge (number + icon, not colour alone).
//  - Search bar is 50 pt tall, header icons 44 pt (the minimum), full width bar (Fitts' law).
//  - Cards show Verified, price and match as icon + words.
const SERIF = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });
const LOGO = require('../../../assets/images/brand/roommateiq-logo-brand.png');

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
  // hero: headline + house fade and lift away together as the page scrolls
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
        <View style={styles.hero}>
          <HeroSky topInset={insets.top} />
          <View style={[styles.top, { paddingTop: insets.top + 10 }]}>
            <View style={styles.brand}>
              <Image source={LOGO} style={styles.logo} contentFit="contain" accessibilityLabel="RoommateIQ logo" />
              <Text style={styles.brandText}>RoommateIQ</Text>
            </View>
            <View style={styles.topActions}>
            {/* Saved lives in the header (heart), not as a full-width row: it's a secondary shortcut */}
            <Pressable
              onPress={() => navigation.navigate('Favourites')}
              accessibilityRole="button"
              accessibilityLabel={fav.ids.length ? `Saved, ${fav.ids.length}` : 'Saved'}
              style={styles.bell}
            >
              <Ionicons name="heart-outline" size={25} color={COLORS.charcoal} />
              {fav.ids.length > 0 && (
                <View style={[styles.badge, styles.savedBadge]}>
                  <Text style={[styles.badgeText, styles.savedBadgeText]}>{fav.ids.length}</Text>
                </View>
              )}
            </Pressable>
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
          </View>

          {/* headline and house share one ground line, so they read as one scene */}
          <Animated.View style={headStyle}>
            <View style={styles.scene}>
              <View style={styles.house}>
                <HouseHero width={HOUSE_W} hint={false} onEnter={() => goSearch({ tab: 'rooms' })} />
              </View>
              {/* soft ash grey ground that starts at the house's base and fades down into the page */}
              <LinearGradient
                pointerEvents="none"
                colors={[COLORS.groundGlow, COLORS.fadeOffWhite]}
                style={styles.groundGlow}
              />
              <View pointerEvents="none" style={styles.headline}>
                <Text style={styles.h1} accessibilityRole="header">
                  Find your{'\n'}
                  <Text style={styles.h1i}>perfect</Text>{'\n'}space
                </Text>
                {/* quiet caption in the empty corner beside the garage, not a full extra line */}
                <Text style={styles.hintText}>Tap the house{'\n'}to explore</Text>
              </View>
            </View>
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
              <Ionicons name="options-outline" size={20} color={COLORS.white} />
            </Pressable>
          </Pressable>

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
  hero: { overflow: 'hidden', paddingBottom: 20 },
  scene: { height: HOUSE_H, marginTop: 34 },
  house: { position: 'absolute', right: 10, bottom: 0 },
  // text sits top-left, beside the roof and above the garage, so nothing touches
  headline: { position: 'absolute', left: 24, top: 0 },
  groundGlow: { position: 'absolute', right: 22, top: HOUSE_H, width: HOUSE_W - 24, height: 20, borderBottomLeftRadius: 999, borderBottomRightRadius: 999 },
  hintText: { marginTop: 8, fontSize: 12, lineHeight: 16, color: COLORS.muted },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  logo: { width: 60, height: 51 },
  brandText: { fontSize: 22, fontWeight: '700', color: COLORS.deepBurgundy },
  bell: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.85)' },
  badge: { position: 'absolute', top: 2, right: 0, minWidth: 18, height: 18, paddingHorizontal: 4, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.vermilion, borderWidth: 2, borderColor: COLORS.white },
  badgeText: { fontSize: 10, fontWeight: '700', color: COLORS.white },
  // saved count is information, not an alert: soft cyan instead of the red notification badge
  savedBadge: { backgroundColor: COLORS.softCyan },
  savedBadgeText: { color: COLORS.charcoal },
  h1: { fontSize: 30, lineHeight: 34, fontWeight: '700', color: COLORS.charcoal },
  h1i: { fontFamily: SERIF, fontStyle: 'italic', color: COLORS.deepBurgundy },
  search: { marginTop: 0,minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 16, paddingRight: 6, borderRadius: 25, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.ashGrey, shadowColor: COLORS.charcoal, shadowOpacity: 0.1, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 4 },
  searchText: { flex: 1, fontSize: 15, color: COLORS.muted },
  filterBtn: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.deepBurgundy },
  gap: { marginTop: 24 },
  band: { marginTop: 28, marginHorizontal: -24, paddingHorizontal: 24, paddingTop: 4, paddingBottom: 28 },
  section: { fontSize: 20, fontWeight: '700', color: COLORS.charcoal },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  activity: { marginTop: 12, borderRadius: 18, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.ashGrey },
  actRow: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16 },
  actDivider: { borderTopWidth: 1, borderTopColor: COLORS.ashGrey },
  actText: { flex: 1, fontSize: 15, color: COLORS.charcoal },
  actTime: { fontSize: 13, color: COLORS.muted },
  pressed: { backgroundColor: COLORS.burgundyPressed },
  list: { gap: 14, marginTop: 12 },
});
