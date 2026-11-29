import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import COLORS from '../constants/colors';
import { navigationRef } from '../navigation/navigationRef';
import useReduceMotion from '../hooks/useReduceMotion';
import haptic from './haptics';
import { getA11y, stepZoom, useA11y, ZOOM_STEPS, zoomLabel } from './settings';
import { EXAMPLES, runCommand } from './voice';
import { readPage } from './pageText';
import { speak, stopSpeaking, useReading } from './speak';
import Zoom from './Zoom';

// Floating accessibility button, on every screen of both sides (above the tab bar).
// Tap it for: Read this page, Voice command, Zoom in, Zoom out, Accessibility settings.
// It can be hidden on the Accessibility page.
//
// Voice commands
//  - Web (Chrome / Edge): the phone's speech recognition listens straight away.
//  - Expo Go: apps there can't use the microphone for speech recognition, so the
//    box opens with the keyboard: tap the keyboard's microphone and speak (your
//    phone turns it into text), or type. The command then runs the same way.
//  - Every command gets a reply on screen, read out loud (can be turned off),
//    and a success / error vibration.
//  - "Read this page" reads the words on the open screen out loud, top to
//    bottom (pageText.js); "Stop reading" stops it. It keeps reading after the
//    box closes. With TalkBack / VoiceOver on, the phone's reader says it.

const SR = Platform.OS === 'web' && typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

export default function A11yDock({ bottomGap = 100 }) {
  const { dock, zoom } = useA11y();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [voice, setVoice] = useState(false);
  const reading = useReading();
  if (!dock && !voice) return null;

  const readAloud = () => {
    setOpen(false);
    if (reading) {
      stopSpeaking();
      haptic.light();
      return;
    }
    const page = readPage();
    if (page) haptic.success();
    else haptic.error();
    speak(page || "There's nothing to read on this page.", { page: !!page });
  };

  const zoomBy = (dir) => {
    const z = stepZoom(dir);
    if (z) haptic.light();
    else haptic.warning();
  };

  return (
    <>
      {dock && (
        <View style={[styles.dock, { bottom: insets.bottom + bottomGap }]} pointerEvents="box-none">
          {open && (
            <View style={styles.menu}>
              <DockItem icon={reading ? 'stop' : 'volume-high'} label={reading ? 'Stop reading' : 'Read this page'} onPress={readAloud} />
              <DockItem icon="mic" label="Voice command" onPress={() => { setOpen(false); setVoice(true); }} />
              <DockItem icon="add" label={`Zoom in (${zoomLabel(zoom)})`} onPress={() => zoomBy(1)} disabled={zoom === ZOOM_STEPS[ZOOM_STEPS.length - 1]} />
              <DockItem icon="remove" label="Zoom out" onPress={() => zoomBy(-1)} disabled={zoom === ZOOM_STEPS[0]} />
              <DockItem icon="options-outline" label="Accessibility settings" onPress={() => { setOpen(false); navigationRef.navigate('Accessibility'); }} />
            </View>
          )}
          <Pressable
            onPress={() => setOpen((o) => !o)}
            style={({ pressed }) => [styles.fab, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={open ? 'Close accessibility menu' : 'Accessibility menu: read page, voice command and zoom'}
            accessibilityState={{ expanded: open }}
          >
            <Ionicons name={open ? 'close' : 'accessibility'} size={26} color={COLORS.white} />
          </Pressable>
        </View>
      )}
      {voice && <VoiceSheet onClose={() => setVoice(false)} />}
    </>
  );
}

function DockItem({ icon, label, onPress, disabled }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.item, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
    >
      {/* dim the contents, not the pill, so nothing shows through it */}
      <Text style={[styles.itemText, disabled && styles.disabled]}>{label}</Text>
      <View style={[styles.itemIcon, disabled && styles.disabled]}>
        <Ionicons name={icon} size={20} color={COLORS.deepBurgundy} />
      </View>
    </Pressable>
  );
}

function VoiceSheet({ onClose }) {
  const reduce = useReduceMotion();
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState('');
  const [reply, setReply] = useState(null);
  const [typed, setTyped] = useState('');
  const rec = useRef(null);
  const reading = useReading();
  const pulse = useRef(new Animated.Value(0)).current;

  const handle = (text) => {
    const r = runCommand(text);
    setHeard(text);
    setReply(r);
    if (r.ok) haptic.success();
    else haptic.error();
    if (r.read) speak(r.read, { page: true }); // the page itself, always out loud
    else if (!r.quiet && getA11y().spoken) speak(r.say);
    if (r.navigated) setTimeout(onClose, 900);
  };

  const listen = () => {
    if (!SR) return;
    stopSpeaking(); // don't let the mic hear us talking
    try {
      const r = new SR();
      r.lang = 'en-US';
      r.interimResults = true;
      r.maxAlternatives = 1;
      r.onresult = (e) => {
        const res = e.results[e.results.length - 1];
        setHeard(res[0].transcript);
        if (res.isFinal) handle(res[0].transcript);
      };
      r.onerror = (e) => {
        setListening(false);
        setReply({ ok: false, say: e.error === 'not-allowed' ? 'Microphone access was blocked. Allow it, or type below.' : "I didn't hear anything. Tap the microphone to try again." });
        haptic.error();
      };
      r.onend = () => setListening(false);
      rec.current = r;
      setReply(null);
      setHeard('');
      setListening(true);
      haptic.medium();
      r.start();
    } catch {
      setListening(false);
    }
  };

  useEffect(() => {
    listen();
    return () => {
      rec.current?.abort?.(); // a page being read keeps going after the box closes
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!listening || reduce) {
      pulse.setValue(0);
      return undefined;
    }
    const loop = Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 1100, easing: Easing.out(Easing.quad), useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [listening, reduce]); // eslint-disable-line react-hooks/exhaustive-deps

  const ring = {
    transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.7] }) }],
    opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }),
  };

  return (
    // Its own top layer (Modal): always above the tab bar, the accessibility
    // button and everything else, and it moves up with the keyboard. Zoom applies here too.
    <Modal transparent visible animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Zoom>
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.backdrop} accessibilityViewIsModal>
            <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close voice command" accessibilityRole="button" />
            <View style={styles.sheet}>
              <View style={styles.sheetHead}>
                <Text style={styles.sheetTitle} accessibilityRole="header">Voice command</Text>
                <Pressable onPress={onClose} style={styles.close} accessibilityRole="button" accessibilityLabel="Close">
                  <Ionicons name="close" size={22} color={COLORS.charcoal} />
                </Pressable>
              </View>

              {SR ? (
                <View style={styles.micWrap}>
                  <Animated.View style={[styles.ring, ring]} />
                  <Pressable
                    onPress={listening ? () => rec.current?.stop() : listen}
                    style={({ pressed }) => [styles.mic, listening && styles.micOn, pressed && styles.pressed]}
                    accessibilityRole="button"
                    accessibilityLabel={listening ? 'Stop listening' : 'Start listening'}
                  >
                    <Ionicons name="mic" size={34} color={COLORS.white} />
                  </Pressable>
                  <Text style={styles.status} accessibilityLiveRegion="polite">
                    {listening ? 'Listening… say a command' : 'Tap the microphone to speak'}
                  </Text>
                </View>
              ) : null}
              <Pressable
                onPress={() => handle(reading ? 'Stop reading' : 'Read this page')}
                style={({ pressed }) => [styles.readBtn, reading && styles.readBtnOn, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel={reading ? 'Stop reading' : 'Read this page out loud'}
              >
                <Ionicons name={reading ? 'stop-circle' : 'volume-high'} size={20} color={reading ? COLORS.white : COLORS.deepBurgundy} />
                <Text style={[styles.readText, reading && styles.readTextOn]}>{reading ? 'Stop reading' : 'Read this page'}</Text>
              </Pressable>
              {/* typing works everywhere; in Expo Go the keyboard's microphone turns speech into text */}
              <View style={styles.typeBox}>
                <View style={styles.hint}>
                  <Ionicons name={SR ? 'create-outline' : 'mic-outline'} size={18} color={COLORS.deepBurgundy} />
                  <Text style={styles.hintText}>{SR ? 'Or type a command.' : 'Tap the microphone on your keyboard and speak, or type.'}</Text>
                </View>
                <View style={styles.inputRow}>
                  <TextInput
                    style={styles.input}
                    value={typed}
                    onChangeText={setTyped}
                    placeholder="e.g. Open messages"
                    placeholderTextColor={COLORS.muted}
                    autoFocus={!SR}
                    returnKeyType="go"
                    onSubmitEditing={() => typed.trim() && handle(typed)}
                    accessibilityLabel="Voice command"
                  />
                  <Pressable
                    onPress={() => typed.trim() && handle(typed)}
                    style={({ pressed }) => [styles.go, pressed && styles.pressed]}
                    accessibilityRole="button"
                    accessibilityLabel="Run command"
                  >
                    <Ionicons name="arrow-forward" size={22} color={COLORS.white} />
                  </Pressable>
                </View>
              </View>

              {!!heard && <Text style={styles.heard}>“{heard}”</Text>}
              {reply && (
                <View style={[styles.reply, !reply.ok && styles.replyBad]} accessible accessibilityLiveRegion="assertive">
                  <Ionicons name={reply.ok ? 'checkmark-circle' : 'alert-circle'} size={20} color={reply.ok ? COLORS.success : COLORS.vermilion} />
                  <Text style={styles.replyText}>{reply.say}</Text>
                </View>
              )}

              <Text style={styles.tryLabel}>Try saying</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.examples} keyboardShouldPersistTaps="handled">
                {EXAMPLES.map((e) => (
                  <Pressable key={e} onPress={() => handle(e)} style={({ pressed }) => [styles.example, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel={`Run: ${e}`}>
                    <Text style={styles.exampleText}>{e}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Zoom>
    </Modal>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.45 },
  dock: { position: 'absolute', right: 16, alignItems: 'flex-end', zIndex: 60 },
  fab: {
    width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.deepBurgundy,
    borderWidth: 2, borderColor: COLORS.white,
    shadowColor: COLORS.charcoal, shadowOpacity: 0.25, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 6,
  },
  menu: { gap: 8, marginBottom: 10, alignItems: 'flex-end' },
  item: {
    flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingLeft: 14, paddingRight: 6, borderRadius: 24,
    backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.ashGrey,
    shadowColor: COLORS.charcoal, shadowOpacity: 0.12, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 3,
  },
  itemText: { fontSize: 15, fontWeight: '700', color: COLORS.charcoal },
  itemIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.burgundyTint },
  flex: { flex: 1 },
  backdrop: { flex: 1, justifyContent: 'flex-start', paddingTop: 70, paddingHorizontal: 16, backgroundColor: 'rgba(41, 41, 41, 0.5)' },
  sheet: { borderRadius: 22, padding: 18, backgroundColor: COLORS.offWhite },
  sheetHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sheetTitle: { fontSize: 20, fontWeight: '700', color: COLORS.charcoal },
  close: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  micWrap: { alignItems: 'center', marginTop: 14 },
  ring: { position: 'absolute', top: 0, width: 84, height: 84, borderRadius: 42, backgroundColor: COLORS.deepBurgundy },
  mic: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.charcoal },
  micOn: { backgroundColor: COLORS.deepBurgundy },
  status: { marginTop: 12, fontSize: 15, fontWeight: '600', color: COLORS.charcoal },
  readBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, alignSelf: 'center', minHeight: 44, marginTop: 14,
    paddingHorizontal: 18, borderRadius: 22, borderWidth: 1.5, borderColor: COLORS.deepBurgundy, backgroundColor: COLORS.white,
  },
  readBtnOn: { backgroundColor: COLORS.deepBurgundy },
  readText: { fontSize: 15, fontWeight: '700', color: COLORS.deepBurgundy },
  readTextOn: { color: COLORS.white },
  typeBox: { marginTop: 12 },
  hint: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  hintText: { flex: 1, fontSize: 14, color: COLORS.muted },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  input: { flex: 1, minWidth: 0, height: 50, paddingHorizontal: 16, borderRadius: 25, borderWidth: 1.5, borderColor: COLORS.ashGrey, fontSize: 16, color: COLORS.charcoal, backgroundColor: COLORS.white },
  go: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.deepBurgundy },
  heard: { marginTop: 14, fontSize: 16, fontStyle: 'italic', color: COLORS.charcoal, textAlign: 'center' },
  reply: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10, padding: 12, borderRadius: 14, backgroundColor: COLORS.softCyanTint },
  replyBad: { backgroundColor: 'rgba(228, 71, 40, 0.08)' },
  replyText: { flex: 1, fontSize: 15, lineHeight: 20, color: COLORS.charcoal },
  tryLabel: { marginTop: 16, fontSize: 13, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', color: COLORS.deepBurgundy },
  examples: { gap: 8, paddingVertical: 8 },
  example: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 20, backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.ashGrey },
  exampleText: { fontSize: 14, fontWeight: '600', color: COLORS.charcoal },
});
