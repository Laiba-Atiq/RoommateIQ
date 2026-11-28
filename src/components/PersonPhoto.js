import { Image, StyleSheet } from 'react-native';
import { photoFor } from '../constants/peoplePhotos';

// Fills a round avatar with the person's photo. Renders nothing when there is
// no photo, so the caller shows initials instead. The name is read out by the
// surrounding row, so the photo itself is decorative for screen readers.
export default function PersonPhoto({ name }) {
  const src = photoFor(name);
  if (!src) return null;
  return <Image source={src} style={styles.photo} resizeMode="cover" accessible={false} importantForAccessibility="no" />;
}

const styles = StyleSheet.create({
  // explicit size: on web the picture's own size would otherwise win
  photo: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', borderRadius: 999 },
});
