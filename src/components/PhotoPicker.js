import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import COLORS from '../constants/colors';
import ErrorText from './ErrorText';

// Add up to `max` photos from the camera or the gallery, see them as thumbnails, remove any.
// Used for the room photos roommates see and for the property photos used to verify a listing.
//
// HCI notes
//  - Recognition: you see exactly what you added, in order, and a counter ("2 of 6").
//  - User control: every photo has a remove button; the "Add" tile disappears at the limit.
//  - Tap targets: Add tile and remove buttons are at least 44 pt.
//  - Errors say what to do (camera off: choose from gallery instead).
export default function PhotoPicker({ label, hint, photos, onChange, max = 6, error, readOnly = false, coverNote = false }) {
  const [sheet, setSheet] = useState(false);
  const [problem, setProblem] = useState('');

  const add = async (useCamera) => {
    setSheet(false);
    setProblem('');
    try {
      if (useCamera) {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) return setProblem('Camera access is off. Choose from your gallery instead, or allow the camera in your phone settings.');
      }
      const left = max - photos.length;
      const res = useCamera
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.7 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7, allowsMultipleSelection: true, selectionLimit: left });
      if (res.canceled) return;
      const next = res.assets.slice(0, left).map((a) => ({ uri: a.uri }));
      onChange([...photos, ...next]);
    } catch {
      setProblem("Couldn't open that. Try the other option.");
    }
  };

  return (
    <View>
      {label ? (
        <View style={styles.head}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.count}>{photos.length} of {max}</Text>
        </View>
      ) : null}
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}

      <View style={styles.grid}>
        {photos.map((p, i) => (
          <View key={`${p.uri}-${i}`} style={styles.thumbBox}>
            <Image source={{ uri: p.uri }} style={styles.thumb} contentFit="cover" accessibilityLabel={`Photo ${i + 1} of ${photos.length}`} />
            {coverNote && i === 0 && (
              <View style={styles.cover}>
                <Text style={styles.coverText}>Cover</Text>
              </View>
            )}
            {!readOnly && (
              <Pressable
                onPress={() => onChange(photos.filter((_, j) => j !== i))}
                accessibilityRole="button"
                accessibilityLabel={`Remove photo ${i + 1}`}
                hitSlop={8}
                style={styles.remove}
              >
                <Ionicons name="close" size={16} color={COLORS.white} />
              </Pressable>
            )}
          </View>
        ))}
        {!readOnly && photos.length < max && (
          <Pressable
            onPress={() => setSheet(true)}
            accessibilityRole="button"
            accessibilityLabel={photos.length ? 'Add another photo' : 'Add photos'}
            style={({ pressed }) => [styles.add, pressed && styles.pressed]}
          >
            <Ionicons name="camera-outline" size={26} color={COLORS.deepBurgundy} />
            <Text style={styles.addText}>{photos.length ? 'Add more' : 'Add photos'}</Text>
          </Pressable>
        )}
      </View>
      {problem ? <ErrorText>{problem}</ErrorText> : null}
      {error ? <ErrorText>{error}</ErrorText> : null}

      <Modal visible={sheet} transparent animationType="slide" onRequestClose={() => setSheet(false)}>
        <Pressable style={styles.backdrop} onPress={() => setSheet(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <Text style={styles.sheetTitle}>{label ?? 'Add photos'}</Text>
            <SheetOption icon="camera-outline" text="Take a photo" onPress={() => add(true)} />
            <SheetOption icon="images-outline" text="Choose from gallery" onPress={() => add(false)} />
            <Pressable onPress={() => setSheet(false)} style={styles.cancel} accessibilityRole="button" accessibilityLabel="Cancel">
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function SheetOption({ icon, text, onPress }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={text} style={({ pressed }) => [styles.option, pressed && styles.pressed]}>
      <View style={styles.optionIcon}>
        <Ionicons name={icon} size={22} color={COLORS.deepBurgundy} />
      </View>
      <Text style={styles.optionText}>{text}</Text>
    </Pressable>
  );
}

const SIZE = 96;
const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.charcoal },
  count: { fontSize: 13, color: COLORS.muted },
  hint: { marginTop: 4, marginBottom: 4, fontSize: 13, lineHeight: 18, color: COLORS.muted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 },
  pressed: { backgroundColor: COLORS.burgundyTint },
  thumbBox: { width: SIZE, height: SIZE, borderRadius: 14, overflow: 'hidden', backgroundColor: COLORS.ashGrey },
  thumb: { width: SIZE, height: SIZE },
  remove: { position: 'absolute', top: 4, right: 4, width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.charcoal },
  cover: { position: 'absolute', left: 4, bottom: 4, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, backgroundColor: COLORS.softCyan },
  coverText: { fontSize: 11, fontWeight: '700', color: COLORS.charcoal },
  add: { width: SIZE, height: SIZE, borderRadius: 14, borderWidth: 1.5, borderStyle: 'dashed', borderColor: COLORS.deepBurgundy, alignItems: 'center', justifyContent: 'center', gap: 4, backgroundColor: COLORS.white },
  addText: { fontSize: 12, fontWeight: '700', color: COLORS.deepBurgundy },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(41,41,41,0.5)' },
  sheet: { padding: 20, paddingBottom: 28, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: COLORS.offWhite },
  sheetTitle: { fontSize: 18, fontWeight: '700', color: COLORS.charcoal, marginBottom: 8 },
  option: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12 },
  optionIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  optionText: { fontSize: 16, color: COLORS.charcoal },
  cancel: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  cancelText: { fontSize: 16, fontWeight: '600', color: COLORS.charcoal },
});
