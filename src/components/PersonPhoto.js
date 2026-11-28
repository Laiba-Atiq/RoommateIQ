import { photoFor } from '../constants/peoplePhotos';
import LoadingPhoto from './LoadingPhoto';

// Fills a round avatar with the person's photo (faded logo while it loads).
// Renders nothing when there is no photo, so the caller shows initials instead. The name is read out by the
// surrounding row, so the photo itself is decorative for screen readers.
export default function PersonPhoto({ name }) {
  const src = photoFor(name);
  if (!src) return null;
  return <LoadingPhoto source={src} photoKey={name} decorative />;
}

