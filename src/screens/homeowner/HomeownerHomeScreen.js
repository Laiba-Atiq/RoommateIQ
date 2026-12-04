import { useRef } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Animated, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/colors';
import TextLink from '../../components/TextLink';
import Reveal, { RevealContext } from '../../components/Reveal';
import useReduceMotion from '../../hooks/useReduceMotion';
import { FeaturedCard } from '../roommate/components/Cards';
import HouseHero from '../roommate/components/HouseHero';
import HeroSky from '../roommate/components/HeroSky';
import { useHomeownerStore } from './HomeownerStore';
import goTo from './goTo';
import { GuestRow } from './components/HomeParts';
import { average, guestRating, guests, roomReviews } from './data/mockData';

// Homeowner Home: the same landing page as the room-seeker Home (consistency): the
// building-house hero with drifting clouds beside the headline, a pill, one burgundy
// action tile, big room cards, then a soft list of your top guests. Requests live in the Maintenance tab (one filtered list).
//
// Moved out of Home so it stays calm: rent collected and the stat tiles live in Account and
// Earnings (and the Rooms, Reviews and Maintenance tabs); reviews are in Account > Reviews.
//
// HCI notes
//  - One clear headline and one obvious next step (list a room), photos do the work.
//  - The bell has a count badge (number + icon, not colour alone).
//  - Pill and tile are 50 pt tall (above the 44 pt minimum), full width (Fitts' law).
const SERIF = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });
const LOGO = require('../../../assets/images/brand/roommateiq-logo-brand.png');
const HOUSE_W = 290;
const HOUSE_H = Math.round(HOUSE_W * (400 / 650));

export default function HomeownerHomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { rooms, unreadCount: unread } = useHomeownerStore();
  const topRooms = [...rooms].sort((a, b) => average(roomReviews(b.id)) - average(roomReviews(a.id))).slice(0, 3);
  const topGuests = [...guests].sort((a, b) => guestRating(b) - guestRating(a)).slice(0, 3);

  const reduce = useReduceMotion();
  const scrollY = useRef(new Animated.Value(0)).current;
  const contentRef = useRef(null);
  const onScroll = Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true });
  // hero: headline + house fade and lift away together as the page scrolls
  const headStyle = reduce ? null : {
    opacity: scrollY.interpolate({ inputRange: [0, 160], outputRange: [1, 0], extrapolate: 'clamp' }),
    transform: [{ translateY: scrollY.interpolate({ inputRange: [0, 160], outputRange: [0, -24], extrapolate: 'clamp' }) }],
  };
  const goRooms = () => goTo(navigation, 'Rooms');

  return (
    <View style={styles.safe}>
      <StatusBar style="dark" />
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

          {/* headline and house share one scene, same as the room-seeker Home */}
          <Animated.View style={headStyle}>
            <View style={styles.scene}>
              <View style={styles.house}>
                <HouseHero width={HOUSE_W} hint={false} a11yHint="Opens your rooms" onEnter={goRooms} />
              </View>
              {/* soft ash grey ground that starts at the house's base and fades down into the page */}
              <LinearGradient
                pointerEvents="none"
                colors={[COLORS.groundGlow, COLORS.fadeOffWhite]}
                style={styles.groundGlow}
              />
              <View pointerEvents="none" style={styles.headline}>
                <Text style={styles.h1} accessibilityRole="header">
                  Share your{'\n'}
                  <Text style={styles.h1i}>perfect</Text>{'\n'}space
                </Text>
                {/* quiet caption in the empty corner beside the garage, not a full extra line */}
                <Text style={styles.hintText}>Tap the house{'\n'}to see rooms</Text>
              </View>
            </View>
          </Animated.View>
        </View>

        {/* pill */}
        <View style={styles.pad}>
          <Pressable
            onPress={goRooms}
            accessibilityRole="button"
            accessibilityLabel="Open your rooms"
            style={styles.search}
          >
            <Ionicons name="bed-outline" size={22} color={COLORS.muted} />
            <Text style={styles.searchText} numberOfLines={1}>Your rooms and guests</Text>
            <View style={styles.filterBtn}>
              <Ionicons name="chevron-forward" size={20} color={COLORS.white} />
            </View>
          </Pressable>

          {/* main action */}
          <View style={styles.shortcuts}>
            <Pressable
              onPress={() => goTo(navigation, 'AddRoom')}
              accessibilityRole="button"
              accessibilityLabel="List a new room"
              style={({ pressed }) => [styles.shortcut, pressed && styles.pressed]}
            >
              <Ionicons name="add-circle-outline" size={22} color={COLORS.white} />
              <Text style={styles.shortcutText}>List a new room</Text>
            </Pressable>
          </View>

          {/* your rooms */}
          <View style={[styles.sectionRow, styles.gap]}>
            <Text style={styles.section}>Your rooms</Text>
            <TextLink title="See all" onPress={goRooms} />
          </View>
          <View style={styles.list}>
            {topRooms.map((r) => (
              <Reveal key={r.id}>
                <FeaturedCard
                  hideHeart
                  room={{
                    id: r.id,
                    title: r.name,
                    area: r.area,
                    rent: r.rent,
                    photo: r.photo,
                    rating: average(roomReviews(r.id)),
                    reviewCount: roomReviews(r.id).length,
                    verified: r.verification?.status === 'Verified',
                    tag: `${r.occupiedBeds} of ${r.beds} bed${r.beds > 1 ? 's' : ''} taken`,
                  }}
                  onPress={() => goTo(navigation, 'RoomDetail', { roomId: r.id })}
                />
              </Reveal>
            ))}
          </View>

          {/* guests */}
          <View style={styles.band}>
            <View style={[styles.sectionRow, styles.gap]}>
              <Text style={styles.section}>Top rated guests</Text>
            </View>
            <Reveal style={styles.activity}>
              {topGuests.map((g, i) => (
                <GuestRow
                  key={g.id}
                  guest={g}
                  rating={guestRating(g)}
                  subtitle={`${g.place} · ${g.roomsRented.length} room${g.roomsRented.length > 1 ? 's' : ''} rented`}
                  last={i === topGuests.length - 1}
                  onPress={() => goTo(navigation, 'GuestProfile', { guestId: g.id })}
                />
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
  logo: { width: 60, height: 51 },
  brandText: { fontSize: 22, fontWeight: '700', color: COLORS.deepBurgundy },
  bell: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.85)' },
  badge: { position: 'absolute', top: 2, right: 0, minWidth: 18, height: 18, paddingHorizontal: 4, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.vermilion, borderWidth: 2, borderColor: COLORS.white },
  badgeText: { fontSize: 10, fontWeight: '700', color: COLORS.white },
  h1: { fontSize: 30, lineHeight: 34, fontWeight: '700', color: COLORS.charcoal },
  h1i: { fontFamily: SERIF, fontStyle: 'italic', color: COLORS.deepBurgundy },
  search: { minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 16, paddingRight: 6, borderRadius: 25, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.ashGrey, shadowColor: COLORS.charcoal, shadowOpacity: 0.1, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 4 },
  searchText: { flex: 1, fontSize: 15, color: COLORS.muted },
  filterBtn: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.deepBurgundy },
  gap: { marginTop: 24 },
  band: { marginTop: 28, marginHorizontal: -24, paddingHorizontal: 24, paddingTop: 4, paddingBottom: 28 },
  section: { fontSize: 20, fontWeight: '700', color: COLORS.charcoal },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  shortcuts: { flexDirection: 'row', gap: 10, marginTop: 12 },
  shortcut: { flex: 1, minHeight: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderRadius: 18, backgroundColor: COLORS.deepBurgundy },
  shortcutText: { fontSize: 15, fontWeight: '700', color: COLORS.white },
  shortcutCount: { minWidth: 22, paddingHorizontal: 6, borderRadius: 11, textAlign: 'center', overflow: 'hidden', fontSize: 12, fontWeight: '700', lineHeight: 22, color: COLORS.charcoal, backgroundColor: COLORS.softCyan },
  activity: { marginTop: 12, borderRadius: 18, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.ashGrey },
  actRow: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16 },
  actDivider: { borderTopWidth: 1, borderTopColor: COLORS.ashGrey },
  actText: { flex: 1, fontSize: 15, color: COLORS.charcoal },
  actTime: { fontSize: 13, color: COLORS.muted },
  pressed: { backgroundColor: COLORS.burgundyPressed },
  list: { gap: 14, marginTop: 12 },
});
