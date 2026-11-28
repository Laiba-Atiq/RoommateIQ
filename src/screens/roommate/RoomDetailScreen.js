import { Text } from 'react-native';
import { StyleSheet } from 'react-native';
import COLORS from '../../constants/colors';
import { getSeekerProfile } from '../../services/seekerProfile';
import { openChat } from '../../services/chats';
import { ROOMS, withScores } from './data/mock';
import { Chips, DetailScreen, Facts, Section } from './components/Detail';

// Room: photo, price, who it suits, the room's facts, one action. (Compatibility is between people, so it lives on the roommate page.)
export default function RoomDetailScreen({ navigation, route }) {
  const mine = getSeekerProfile()?.answers ?? {};
  const room = withScores(ROOMS, mine).find((r) => r.id === route.params?.id);
  if (!room) return null;
  const message = () => navigation.navigate('Chat', { id: openChat(`owner-${room.id}`, 'Room owner') });
  return (
    <DetailScreen
      navigation={navigation}
      photo={room.image}
      photoLabel={`Photo of ${room.title}`}
      heartId={room.id}
      heartLabel={room.title}
      action="Message the owner"
      onAction={message}
    >
      <Text style={styles.title} accessibilityRole="header">{room.title}</Text>
      <Text style={styles.area}>{room.area}</Text>
      <Text style={styles.price}>PKR {room.rent.toLocaleString()}<Text style={styles.per}>/mo</Text></Text>
      <Chips verified={room.verified} />
      <Section title="The room">
        <Facts
          rows={[
            ['bed-outline', 'Type', room.type],
            ['people-outline', 'Best for', room.tag],
            ['location-outline', 'Distance', `${room.distance} km`],
            ['cash-outline', 'Rent', `PKR ${room.rent.toLocaleString()}/mo`],
          ]}
        />
      </Section>
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 26, lineHeight: 32, fontWeight: '700', color: COLORS.charcoal },
  area: { marginTop: 4, fontSize: 16, color: COLORS.muted },
  price: { marginTop: 10, fontSize: 28, fontWeight: '700', color: COLORS.deepBurgundy },
  per: { fontSize: 16, fontWeight: '400', color: COLORS.muted },
});
