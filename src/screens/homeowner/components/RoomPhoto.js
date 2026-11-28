import { Image, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../../constants/colors';

// A room's photo, or the bed icon on cyan when it has none yet (e.g. a room
// you just added). Children (like a status chip) sit on top.
export default function RoomPhoto({ room, style, iconSize = 28, children }) {
  return (
    <View style={[styles.box, style]}>
      {room?.photo ? (
        <Image
          source={room.photo}
          style={styles.photo}
          resizeMode="cover"
          accessibilityLabel={`Photo of ${room.name ?? room.title}`}
        />
      ) : (
        <Ionicons name="bed-outline" size={iconSize} color={COLORS.deepBurgundy} />
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  // explicit size: on web the picture's own size would otherwise win
  photo: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  box: { backgroundColor: COLORS.softCyan, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
