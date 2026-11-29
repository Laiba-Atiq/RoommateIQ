import { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

import COLORS from '../../constants/colors';
import ScreenHeader from '../../components/ScreenHeader';
import AuthButton from '../../components/AuthButton';
import PhotoPicker from '../../components/PhotoPicker';
import { useHomeownerStore } from './HomeownerStore';
import Snackbar from './components/Snackbar';
import { EmptyState, cardStyle } from './components/HomeParts';
import { VerificationBadge, verificationMessage } from './components/VerificationParts';
import { VERIFICATION_DOCS } from './data/mockData';

const STEPS = ['Upload', 'Review', 'Listed'];
const STEP_OF = { 'Not submitted': 0, 'Needs changes': 0, 'In review': 1, Verified: 2 };

// Upload the room's original documents and send them for checking.
// The room stays hidden from roommates until it is verified.
export default function RoomVerificationScreen({ navigation, route }) {
  const { roomById, uploadDocument, removeDocument, submitVerification } = useHomeownerStore();
  const room = roomById(route.params?.roomId);
  const [picking, setPicking] = useState(null); // doc key whose upload sheet is open
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  if (!room) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.content}>
          <ScreenHeader title="Verify room" onBack={() => navigation.goBack()} />
          <EmptyState icon="bed-outline" title="This room is no longer listed" />
        </View>
      </SafeAreaView>
    );
  }

  const v = room.verification ?? { status: 'Not submitted', docs: {}, rejected: {} };
  const locked = v.status === 'In review' || v.status === 'Verified';
  // property photos need at least 2; every other item is one uploaded file
  const isDone = (d) => (d.photos ? (v.docs[d.key]?.photos?.length ?? 0) >= 2 : !!v.docs[d.key]);
  const missing = VERIFICATION_DOCS.filter((d) => !isDone(d) || v.rejected?.[d.key]);
  const uploaded = VERIFICATION_DOCS.length - missing.length;

  const pick = async (useCamera) => {
    const key = picking;
    setPicking(null);
    try {
      if (useCamera) {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          return setErrors({ [key]: 'Camera access is off. Choose from your gallery, or allow the camera in your phone settings.' });
        }
      }
      const open = useCamera ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync;
      const res = await open({ mediaTypes: ['images'], quality: 0.7 });
      if (res.canceled) return;
      const asset = res.assets[0];
      uploadDocument(room.id, key, { name: asset.fileName ?? `${key}-photo.jpg`, uri: asset.uri });
      setErrors((e) => ({ ...e, [key]: undefined }));
    } catch {
      setErrors({ [key]: "Couldn't open that. Try the other option." });
    }
  };

  const onSubmit = () => {
    submitVerification(room.id);
    setSubmitted(true);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title="Verify room" subtitle={room.name} onBack={() => navigation.goBack()} />

        {route.params?.justAdded && v.status === 'Not submitted' && (
          <View style={styles.saved}>
            <Ionicons name="checkmark-circle" size={20} color={COLORS.deepBurgundy} />
            <Text style={styles.savedText}>
              Room saved. One more step: upload its documents so it can be listed.
            </Text>
          </View>
        )}

        {/* Where this room stands */}
        <View style={[styles.status, v.status === 'Needs changes' && styles.statusWarn, v.status === 'Verified' && styles.statusOk]}>
          <View style={styles.statusTop}>
            <VerificationBadge status={v.status} />
            {!locked && (
              <Text style={styles.count}>
                {uploaded} of {VERIFICATION_DOCS.length} items
              </Text>
            )}
          </View>
          <Text style={styles.statusText}>{verificationMessage(v.status)}</Text>
          {v.status === 'In review' && v.submittedOn && <Text style={styles.statusSub}>Sent on {v.submittedOn} · usually takes 1–2 working days</Text>}
          {v.status === 'Verified' && v.verifiedOn && <Text style={styles.statusSub}>Verified on {v.verifiedOn}</Text>}

          <Stepper current={STEP_OF[v.status] ?? 0} done={v.status === 'Verified'} />
        </View>

        {/* Documents */}
        <Text style={styles.section}>Documents and photos</Text>
        <View style={styles.docs}>
          {VERIFICATION_DOCS.map((d) =>
            d.photos ? (
              (!locked || (v.docs[d.key]?.photos?.length ?? 0) > 0) && (
                <View key={d.key} style={styles.doc}>
                  <View style={styles.docTop}>
                    <View style={[styles.docIcon, isDone(d) && styles.docIconDone]}>
                      <Ionicons name={isDone(d) ? 'checkmark' : d.icon} size={20} color={COLORS.deepBurgundy} />
                    </View>
                    <View style={styles.flex}>
                      <Text style={styles.docTitle}>{d.title}</Text>
                      <Text style={styles.docHint}>{d.hint}</Text>
                    </View>
                  </View>
                  <PhotoPicker
                    photos={v.docs[d.key]?.photos ?? []}
                    max={8}
                    readOnly={locked}
                    onChange={(list) =>
                      list.length
                        ? uploadDocument(room.id, d.key, { name: `${list.length} photos`, photos: list })
                        : removeDocument(room.id, d.key)
                    }
                  />
                </View>
              )
            ) : (
            <DocCard
              key={d.key}
              doc={d}
              file={v.docs[d.key]}
              problem={v.rejected?.[d.key]}
              error={errors[d.key]}
              locked={locked}
              onUpload={() => setPicking(d.key)}
              onRemove={() => removeDocument(room.id, d.key)}
            />
            )
          )}
        </View>

        <View style={styles.privacy}>
          <Ionicons name="lock-closed-outline" size={18} color={COLORS.deepBurgundy} />
          <Text style={styles.privacyText}>
            Only the RoommateIQ verification team sees these documents and property photos. Roommates never do. They are
            used only to check that the room is really yours to rent.
          </Text>
        </View>

        {!locked && (
          <View style={styles.footer}>
            <AuthButton
              title={v.status === 'Needs changes' ? 'Send again for review' : 'Submit for verification'}
              variant="primary"
              onPress={onSubmit}
              disabled={missing.length > 0}
            />
            {missing.length > 0 && (
              <Text style={styles.footerHint}>
                Still needed: {missing.map((d) => d.title).join(', ')}
              </Text>
            )}
          </View>
        )}
        {v.status === 'Verified' && (
          <Text style={styles.footerHint}>Documents are locked once verified. Need to change one? Contact support from Help centre.</Text>
        )}
      </ScrollView>

      {/* How to add a document */}
      <Modal visible={!!picking} transparent animationType="slide" onRequestClose={() => setPicking(null)}>
        <Pressable style={styles.backdrop} onPress={() => setPicking(null)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <Text style={styles.sheetTitle}>Add {VERIFICATION_DOCS.find((d) => d.key === picking)?.title.toLowerCase()}</Text>
            <Text style={styles.sheetHint}>Make sure all four corners are in the photo and the text is easy to read.</Text>
            <SheetOption icon="camera-outline" label="Take a photo" onPress={() => pick(true)} />
            <SheetOption icon="images-outline" label="Choose from gallery" onPress={() => pick(false)} />
            <Pressable onPress={() => setPicking(null)} style={({ pressed }) => [styles.cancel, pressed && styles.pressed]}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      <Snackbar
        visible={submitted}
        message="Sent for review. We'll notify you when it's approved."
        onHide={() => setSubmitted(false)}
        duration={4000}
      />
    </SafeAreaView>
  );
}

// Upload -> Review -> Listed
function Stepper({ current, done }) {
  return (
    <View style={styles.stepper} accessibilityLabel={`Step ${current + 1} of 3: ${STEPS[current]}`}>
      {STEPS.map((label, i) => {
        const complete = i < current || done;
        const active = i === current && !done;
        return (
          <View key={label} style={styles.step}>
            <View style={styles.stepLineRow}>
              <View style={[styles.line, i === 0 && styles.hidden, (complete || active) && styles.lineOn]} />
              <View style={[styles.dot, complete && styles.dotDone, active && styles.dotActive]}>
                {complete ? (
                  <Ionicons name="checkmark" size={14} color={COLORS.offWhite} />
                ) : (
                  <Text style={[styles.dotText, active && styles.dotTextActive]}>{i + 1}</Text>
                )}
              </View>
              <View style={[styles.line, i === STEPS.length - 1 && styles.hidden, complete && i < current && styles.lineOn]} />
            </View>
            <Text style={[styles.stepLabel, (complete || active) && styles.stepLabelOn]}>{label}</Text>
          </View>
        );
      })}
    </View>
  );
}

function DocCard({ doc, file, problem, error, locked, onUpload, onRemove }) {
  const has = !!file && !problem;
  return (
    <View style={[styles.doc, problem && styles.docProblem]}>
      <View style={styles.docTop}>
        <View style={[styles.docIcon, has && styles.docIconDone]}>
          <Ionicons name={has ? 'checkmark' : doc.icon} size={20} color={COLORS.deepBurgundy} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.docTitle}>{doc.title}</Text>
          <Text style={styles.docHint}>{doc.hint}</Text>
        </View>
      </View>

      {problem ? (
        <View style={styles.problem}>
          <Ionicons name="alert-circle-outline" size={16} color={COLORS.vermilion} />
          <Text style={styles.problemText}>{problem}</Text>
        </View>
      ) : null}

      {has ? (
        <View style={styles.file}>
          {file.uri ? (
            <Image source={{ uri: file.uri }} style={styles.thumb} accessibilityIgnoresInvertColors />
          ) : (
            <View style={[styles.thumb, styles.thumbBlank]}>
              <Ionicons name="image-outline" size={18} color={COLORS.deepBurgundy} />
            </View>
          )}
          <Text style={styles.fileName} numberOfLines={1}>
            {file.name}
          </Text>
          {!locked && (
            <>
              <Pressable onPress={onUpload} style={styles.fileBtn} hitSlop={6} accessibilityRole="button" accessibilityLabel={`Replace ${doc.title}`}>
                <Text style={styles.fileBtnText}>Replace</Text>
              </Pressable>
              <Pressable onPress={onRemove} style={styles.fileBtn} hitSlop={6} accessibilityRole="button" accessibilityLabel={`Remove ${doc.title}`}>
                <Ionicons name="close" size={20} color={COLORS.charcoal} />
              </Pressable>
            </>
          )}
        </View>
      ) : !locked ? (
        <Pressable
          onPress={onUpload}
          style={({ pressed }) => [styles.upload, problem && styles.uploadProblem, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={`Upload ${doc.title}`}
        >
          <Ionicons name="cloud-upload-outline" size={20} color={problem ? COLORS.vermilion : COLORS.deepBurgundy} />
          <Text style={[styles.uploadText, problem && styles.uploadTextProblem]}>{problem ? 'Upload a new one' : 'Upload'}</Text>
        </Pressable>
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

function SheetOption({ icon, label, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.option, pressed && styles.pressed]} accessibilityRole="button">
      <View style={styles.optionIcon}>
        <Ionicons name={icon} size={22} color={COLORS.deepBurgundy} />
      </View>
      <Text style={styles.optionText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  content: { padding: 20, paddingBottom: 40 },
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  hidden: { opacity: 0 },

  saved: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(169, 220, 224, 0.35)',
    marginBottom: 14,
  },
  savedText: { flex: 1, fontSize: 14, fontWeight: '600', color: COLORS.charcoal },

  status: { ...cardStyle, padding: 16 },
  statusWarn: { borderColor: COLORS.vermilion, borderWidth: 1.5 },
  statusOk: { borderColor: COLORS.success, borderWidth: 1.5, backgroundColor: COLORS.successTint },
  statusTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  count: { fontSize: 13, fontWeight: '700', color: COLORS.deepBurgundy },
  statusText: { fontSize: 15, fontWeight: '600', color: COLORS.charcoal, marginTop: 10 },
  statusSub: { fontSize: 13, color: COLORS.charcoal, opacity: 0.7, marginTop: 4 },

  stepper: { flexDirection: 'row', marginTop: 16 },
  step: { flex: 1, alignItems: 'center' },
  stepLineRow: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch' },
  line: { flex: 1, height: 2, backgroundColor: COLORS.ashGrey },
  lineOn: { backgroundColor: COLORS.deepBurgundy },
  dot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.ashGrey,
    backgroundColor: COLORS.offWhite,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotActive: { borderColor: COLORS.deepBurgundy },
  dotDone: { backgroundColor: COLORS.deepBurgundy, borderColor: COLORS.deepBurgundy },
  dotText: { fontSize: 13, fontWeight: '700', color: COLORS.charcoal, opacity: 0.6 },
  dotTextActive: { color: COLORS.deepBurgundy, opacity: 1 },
  stepLabel: { fontSize: 12, color: COLORS.charcoal, opacity: 0.6, marginTop: 6 },
  stepLabelOn: { opacity: 1, fontWeight: '700' },

  section: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: COLORS.deepBurgundy,
    marginTop: 26,
    marginBottom: 10,
  },
  docs: { gap: 12 },
  doc: { ...cardStyle, padding: 14 },
  docProblem: { borderColor: COLORS.vermilion, borderWidth: 1.5 },
  docTop: { flexDirection: 'row', gap: 12 },
  docIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.ashGrey,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docIconDone: { backgroundColor: COLORS.softCyan },
  docTitle: { fontSize: 15, fontWeight: '700', color: COLORS.charcoal },
  docHint: { fontSize: 13, lineHeight: 18, color: COLORS.charcoal, opacity: 0.7, marginTop: 2 },

  problem: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 12,
    padding: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(228, 71, 40, 0.08)',
  },
  problemText: { flex: 1, fontSize: 13, lineHeight: 18, color: COLORS.charcoal },

  file: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
    padding: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(169, 220, 224, 0.2)',
  },
  thumb: { width: 40, height: 40, borderRadius: 8 },
  thumbBlank: { backgroundColor: COLORS.softCyan, alignItems: 'center', justifyContent: 'center' },
  fileName: { flex: 1, fontSize: 14, color: COLORS.charcoal },
  fileBtn: { minWidth: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  fileBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.deepBurgundy },

  upload: {
    marginTop: 12,
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.deepBurgundy,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  uploadProblem: { borderColor: COLORS.vermilion },
  uploadText: { fontSize: 15, fontWeight: '600', color: COLORS.deepBurgundy },
  uploadTextProblem: { color: COLORS.vermilion },
  error: { fontSize: 13, color: COLORS.vermilion, marginTop: 8 },

  privacy: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 18,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(169, 220, 224, 0.25)',
  },
  privacyText: { flex: 1, fontSize: 13, lineHeight: 19, color: COLORS.charcoal },

  footer: { marginTop: 22 },
  footerHint: { fontSize: 13, color: COLORS.charcoal, opacity: 0.75, marginTop: 10, textAlign: 'center' },

  backdrop: { flex: 1, backgroundColor: 'rgba(41, 41, 41, 0.5)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.offWhite,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    paddingBottom: 30,
    gap: 10,
  },
  sheetTitle: { fontSize: 18, fontWeight: '700', color: COLORS.charcoal },
  sheetHint: { fontSize: 14, color: COLORS.charcoal, opacity: 0.75, marginBottom: 6 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.ashGrey,
  },
  optionIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.softCyan,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: { fontSize: 16, fontWeight: '600', color: COLORS.charcoal },
  cancel: { height: 50, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  cancelText: { fontSize: 16, fontWeight: '600', color: COLORS.charcoal },
});
