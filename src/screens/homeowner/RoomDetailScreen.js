import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import COLORS from '../../constants/colors';
import { BackBar } from '../roommate/components/Cards';
import { useHomeownerStore } from './HomeownerStore';
import goTo from './goTo';
import FuseButton from './components/FuseButton';
import RoomPhoto from './components/RoomPhoto';
import { useExpandTarget } from '../../components/ExpandTransition';
import { VerificationBadge, verificationMessage } from './components/VerificationParts';
import {
  EmptyState,
  GuestRow,
  Rating,
  ReviewCard,
  SectionHeader,
  StatusChip,
  cardStyle,
} from './components/HomeParts';
import { average, formatPKR, guestById, guestRating, roomReviews } from './data/mockData';

// Full details of one listing, its tenants and reviews, with Delete.
export default function RoomDetailScreen({ navigation, route }) {
  const { roomById, deleteRoom, clearLastDeleted } = useHomeownerStore();
  const room = roomById(route.params?.roomId);
  // the card's photo grows into this photo spot (and shrinks back on leave)
  const target = useExpandTarget(room ? `room:${room.id}` : null, 18);

  if (!room) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.content}>
          <BackBar onBack={() => navigation.goBack()} />
          <EmptyState icon="bed-outline" title="This room is no longer listed" />
        </View>
      </SafeAreaView>
    );
  }

  const list = roomReviews(room.id);
  const tenants = room.tenants.map(guestById).filter(Boolean);

  // Delete waits for the fuse: tap Undo within 4 s and nothing is removed.
  // (Undo is offered here, so the Rooms tab doesn't show a second one.)
  const id = room.id;
  const onDelete = () => {
    deleteRoom(id);
    clearLastDeleted();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <BackBar onBack={() => navigation.goBack()} />

        <View ref={target.ref} onLayout={target.onLayout} collapsable={false} style={target.style}>
          <RoomPhoto room={room} style={styles.image} iconSize={56}>
            {!room.photo && <Text style={styles.imageNote}>No photo yet</Text>}
          </RoomPhoto>
        </View>
        {room.photos?.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.gallery} style={styles.galleryScroll}>
            {room.photos.map((uri, i) => (
              <Image key={`${uri}-${i}`} source={{ uri }} style={styles.galleryImg} accessibilityLabel={`Room photo ${i + 1} of ${room.photos.length}`} />
            ))}
          </ScrollView>
        )}
        <Text style={styles.pageTitle} accessibilityRole="header">{room.name}</Text>

        {/* Verification: is this room visible to roommates? */}
        <VerificationCard
          status={room.verification?.status ?? 'Not submitted'}
          onPress={() => goTo(navigation, 'RoomVerification', { roomId: room.id })}
        />

        {/* Key facts */}
        <View style={styles.facts}>
          <View style={styles.factsTop}>
            <Text style={styles.rent}>
              {formatPKR(room.rent)}
              <Text style={styles.perMonth}>/mo</Text>
            </Text>
            {/* Availability only matters once roommates can see the room */}
            {room.verification?.status === 'Verified' && <StatusChip room={room} />}
          </View>
          <View style={styles.row}>
            <Ionicons name="location-outline" size={15} color={COLORS.charcoal} />
            <Text style={styles.meta}>{room.area}</Text>
          </View>
          <Pressable
            onPress={() => goTo(navigation, 'Reviews', { roomId: room.id })}
            style={styles.row}
            hitSlop={6}
          >
            <Rating value={average(list)} count={list.length} />
            <Text style={styles.link}>See reviews</Text>
          </Pressable>
        </View>

        <View style={styles.grid}>
          <Fact icon="home-outline" label="Type" value={room.type} />
          <Fact icon="bed-outline" label="Beds" value={`${room.occupiedBeds} of ${room.beds} taken`} />
          <Fact icon="calendar-outline" label="Available" value={room.availableFrom} />
        </View>

        {room.description ? (
          <View style={styles.section}>
            <SectionHeader title="Description" />
            <Text style={styles.body}>{room.description}</Text>
          </View>
        ) : null}

        <View style={styles.section}>
          <SectionHeader title="Amenities" />
          <View style={styles.amenities}>
            {room.amenities.length ? (
              room.amenities.map((a) => (
                <View key={a} style={styles.amenity}>
                  <Ionicons name="checkmark" size={14} color={COLORS.charcoal} />
                  <Text style={styles.amenityText}>{a}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.body}>No amenities added.</Text>
            )}
          </View>
        </View>

        {room.rules ? (
          <View style={styles.section}>
            <SectionHeader title="House rules" />
            <Text style={styles.body}>{room.rules}</Text>
          </View>
        ) : null}

        <View style={styles.section}>
          <SectionHeader title={`Current tenants (${tenants.length})`} />
          {tenants.length ? (
            <View style={styles.card}>
              {tenants.map((g, i) => (
                <GuestRow
                  key={g.id}
                  guest={g}
                  rating={guestRating(g)}
                  last={i === tenants.length - 1}
                  onPress={() => goTo(navigation, 'GuestProfile', { guestId: g.id })}
                />
              ))}
            </View>
          ) : (
            <Text style={styles.body}>Nobody is renting this room right now.</Text>
          )}
        </View>

        {list.length > 0 && (
          <View style={styles.section}>
            <SectionHeader
              title="Latest reviews"
              onSeeAll={() => goTo(navigation, 'Reviews', { roomId: room.id })}
            />
            <View style={styles.reviews}>
              {list.slice(0, 2).map((r) => (
                <ReviewCard
                  key={r.id}
                  review={r}
                  onAuthorPress={() => goTo(navigation, 'GuestProfile', { guestId: r.guestId })}
                />
              ))}
            </View>
          </View>
        )}

        <FuseButton
          label="Delete listing"
          icon="trash-outline"
          doneLabel={`Deleting "${room.name}"`}
          undoLabel="Undo delete"
          size="lg"
          commitOn="fuseEnd"
          background={COLORS.offWhite}
          borderColor={COLORS.vermilion}
          color={COLORS.vermilion}
          accessibilityHint="Deletes this listing after 4 seconds unless you tap Undo"
          onFuseEnd={() => goTo(navigation, 'Rooms')}
          onCommit={onDelete}
          style={styles.delete}
        />
        <Text style={styles.deleteNote}>You get 4 seconds to undo before the listing is removed.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function VerificationCard({ status, onPress }) {
  const listed = status === 'Verified';
  const action = {
    Verified: 'View documents',
    'In review': 'View status',
    'Needs changes': 'Fix documents',
    'Not submitted': 'Upload documents',
  }[status];
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.verify, listed ? styles.verifyOk : styles.verifyTodo, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${verificationMessage(status)} ${action}`}
    >
      <View style={styles.flex}>
        <VerificationBadge status={status} />
        <Text style={styles.verifyText}>{verificationMessage(status)}</Text>
      </View>
      <View style={styles.verifyAction}>
        <Text style={[styles.verifyActionText, !listed && status !== 'In review' && styles.verifyActionTodo]}>{action}</Text>
        <Ionicons name="chevron-forward" size={16} color={COLORS.charcoal} />
      </View>
    </Pressable>
  );
}

function Fact({ icon, label, value }) {
  return (
    <View style={styles.fact}>
      <Ionicons name={icon} size={18} color={COLORS.deepBurgundy} />
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { padding: 20, paddingBottom: 40 },
  pressed: { opacity: 0.7 },
  flex: { flex: 1 },
  verify: { ...cardStyle, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, marginTop: 14 },
  verifyOk: { borderColor: COLORS.softCyan, borderWidth: 1.5, backgroundColor: 'rgba(169, 220, 224, 0.15)' },
  verifyTodo: { borderColor: COLORS.vermilion, borderWidth: 1.5 },
  verifyText: { fontSize: 14, color: COLORS.charcoal, marginTop: 6 },
  verifyAction: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  verifyActionText: { fontSize: 13, fontWeight: '700', color: COLORS.deepBurgundy },
  verifyActionTodo: { color: COLORS.vermilion },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  image: {
    height: 210,
    borderRadius: 18,
    backgroundColor: COLORS.softCyan,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  imageNote: { fontSize: 13, color: COLORS.charcoal, opacity: 0.7 },
  facts: { marginTop: 16 },
  factsTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rent: { fontSize: 24, fontWeight: '700', color: COLORS.deepBurgundy },
  galleryScroll: { marginTop: 10 },
  gallery: { gap: 8 },
  galleryImg: { width: 72, height: 72, borderRadius: 12, backgroundColor: COLORS.ashGrey },
  pageTitle: { fontSize: 26, lineHeight: 32, fontWeight: '700', color: COLORS.charcoal, marginTop: 14 },
  perMonth: { fontSize: 14, fontWeight: '400', color: COLORS.charcoal },
  meta: { fontSize: 14, color: COLORS.charcoal, opacity: 0.75 },
  link: { fontSize: 14, fontWeight: '600', color: COLORS.deepBurgundy, marginLeft: 6 },
  grid: { flexDirection: 'row', gap: 10, marginTop: 16 },
  fact: { ...cardStyle, flex: 1, padding: 12, gap: 4 },
  factLabel: { fontSize: 12, color: COLORS.charcoal, opacity: 0.7, marginTop: 2 },
  factValue: { fontSize: 14, fontWeight: '700', color: COLORS.charcoal },
  section: { marginTop: 26 },
  body: { fontSize: 15, lineHeight: 22, color: COLORS.charcoal },
  amenities: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  amenity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: COLORS.softCyan,
  },
  amenityText: { fontSize: 13, fontWeight: '600', color: COLORS.charcoal },
  card: { ...cardStyle, overflow: 'hidden' },
  reviews: { gap: 12 },
  delete: { marginTop: 32 },
  deleteNote: { fontSize: 13, color: COLORS.muted, textAlign: 'center', marginTop: 8 },
});
