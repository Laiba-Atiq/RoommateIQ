import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../../constants/colors';
import LoadingPhoto from '../../../components/LoadingPhoto';

// A room's photo, or the bed icon on cyan when it has none yet (e.g. a room
// you just added). Children (like a status chip) sit on top. While a photo
// loads it shows the faded logo placeholder.
export default function RoomPhoto({ room, style, iconSize = 28, children }) {
  return (
    <View style={[styles.box, style]}>
      {room?.photo ? (
        <LoadingPhoto source={room.photo} photoKey={room.name ?? room.title} accessibilityLabel={`Photo of ${room.name ?? room.title}`} />
      ) : (
        <Ionicons name="bed-outline" size={iconSize} color={COLORS.deepBurgundy} />
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: COLORS.softCyan, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
