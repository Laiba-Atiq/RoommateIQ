import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../constants/colors';
import haptic from '../a11y/haptics';
import { COLOR_MODES, SWATCHES, mapColor } from '../a11y/palettes';
import { setA11y, stepZoom, useA11y, ZOOM_STEPS, zoomLabel } from '../a11y/settings';
import { HELP } from '../a11y/voice';

// Accessibility (Account > Accessibility, on both sides; also from the floating
// accessibility button or by saying "open accessibility").
//  - Zoom: bigger / smaller with a live preview (low vision).
//  - Colour vision: Standard or one of 3 colour-blind modes; each shows its
//    colours as swatches so you can see the difference before choosing.
//  - Haptics: vibration on taps and results, with a test button.
//  - Voice commands: spoken replies and the floating button, plus what to say.
// HCI: one clear control per setting, words + icons + selected outline (never
// colour alone), 44 pt+ targets, changes apply at once and can be undone here.
export default function AccessibilityScreen({ navigation }) {
  const a = useA11y();
  const zi = ZOOM_STEPS.indexOf(a.zoom);

  const zoomBy = (dir) => {
    if (stepZoom(dir)) haptic.light();
    else haptic.warning();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.top}>
        <Pressable onPress={() => navigation.goBack()} style={({ pressed }) => [styles.back, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Go back">
          <Ionicons name="arrow-back" size={24} color={COLORS.charcoal} />
        </Pressable>
        <Text style={styles.title} accessibilityRole="header">Accessibility</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Zoom */}
        <Section icon="search-outline" title="Zoom" text="Make everything on screen bigger or smaller.">
          <View style={styles.zoomRow}>
            <RoundButton icon="remove" label="Zoom out" onPress={() => zoomBy(-1)} disabled={zi <= 0} />
            <View style={styles.zoomMid} accessible accessibilityLabel={`Zoom ${zoomLabel(a.zoom)}`} accessibilityRole="adjustable">
              <Text style={styles.zoomValue}>{zoomLabel(a.zoom)}</Text>
              <View style={styles.steps}>
                {ZOOM_STEPS.map((z, i) => (
                  <View key={z} style={[styles.step, i <= zi && styles.stepOn]} />
                ))}
              </View>
            </View>
            <RoundButton icon="add" label="Zoom in" onPress={() => zoomBy(1)} disabled={zi >= ZOOM_STEPS.length - 1} />
          </View>
          {a.zoom !== 1 && (
            <Pressable onPress={() => setA11y({ zoom: 1 })} style={({ pressed }) => [styles.link, pressed && styles.pressed]} accessibilityRole="button">
              <Ionicons name="refresh" size={16} color={COLORS.deepBurgundy} />
              <Text style={styles.linkText}>Back to normal size</Text>
            </Pressable>
          )}
        </Section>

        {/* Colour vision */}
        <Section icon="color-palette-outline" title="Colour vision" text="Pick the colours that are easiest for you to tell apart.">
          <View style={styles.modes} accessibilityRole="radiogroup">
            {COLOR_MODES.map((m) => {
              const on = a.colorMode === m.id;
              return (
                <Pressable
                  key={m.id}
                  onPress={() => {
                    if (!on) {
                      haptic.success();
                      setA11y({ colorMode: m.id });
                    }
                  }}
                  style={({ pressed }) => [styles.mode, on && styles.modeOn, pressed && styles.pressed]}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={`${m.title}. ${m.text}`}
                >
                  <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color={on ? COLORS.deepBurgundy : COLORS.muted} />
                  <View style={styles.flex}>
                    <Text style={styles.modeTitle}>{m.title}</Text>
                    <Text style={styles.modeText}>{m.text}</Text>
                    <View style={styles.swatches}>
                      {SWATCHES.map((c) => (
                        // shown as that mode would draw them (unchanged by the current mode)
                        <View key={c} style={[styles.swatch, { backgroundColor: mapColor(m.id, c) }]} a11yRawColors />
                      ))}
                    </View>
                  </View>
                  {on && <Text style={styles.onTag}>On</Text>}
                </Pressable>
              );
            })}
          </View>
        </Section>

        {/* Haptics */}
        <Section icon="phone-portrait-outline" title="Haptic feedback" text="A small vibration when you tap, and a different one when something works or goes wrong.">
          <ToggleRow label="Vibrate on taps and results" value={a.haptics} onChange={(v) => setA11y({ haptics: v })} />
          <View style={styles.testRow}>
            <SmallButton label="Tap" onPress={() => haptic.medium()} disabled={!a.haptics} />
            <SmallButton label="Success" onPress={() => haptic.success()} disabled={!a.haptics} />
            <SmallButton label="Warning" onPress={() => haptic.warning()} disabled={!a.haptics} />
            <SmallButton label="Error" onPress={() => haptic.error()} disabled={!a.haptics} />
          </View>
          <Text style={styles.note}>Phones only: there's no vibration in a web browser.</Text>
        </Section>

        {/* Voice */}
        <Section icon="mic-outline" title="Voice commands" text="Open the floating accessibility button and choose Voice command.">
          <ToggleRow label="Show the accessibility button" value={a.dock} onChange={(v) => setA11y({ dock: v })} />
          <ToggleRow label="Read replies out loud" value={a.spoken} onChange={(v) => setA11y({ spoken: v })} />
          <View style={styles.helpBox}>
            <Text style={styles.helpTitle}>What you can say</Text>
            <Text style={styles.helpText}>{HELP.replace('You can say: ', '')}</Text>
          </View>
        </Section>

        <Pressable
          onPress={() => {
            setA11y({ zoom: 1, colorMode: 'none', haptics: true, spoken: true, dock: true });
            haptic.success();
          }}
          style={({ pressed }) => [styles.reset, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Ionicons name="refresh" size={18} color={COLORS.deepBurgundy} />
          <Text style={styles.resetText}>Reset all to default</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ icon, title, text, children }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <View style={styles.sectionIcon}>
          <Ionicons name={icon} size={20} color={COLORS.deepBurgundy} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.sectionTitle} accessibilityRole="header">{title}</Text>
          <Text style={styles.sectionText}>{text}</Text>
        </View>
      </View>
      {children}
    </View>
  );
}

function RoundButton({ icon, label, onPress, disabled }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.round, pressed && styles.pressed, disabled && styles.disabled]}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
    >
      <Ionicons name={icon} size={26} color={COLORS.white} />
    </Pressable>
  );
}

function ToggleRow({ label, value, onChange }) {
  return (
    <View style={styles.toggle}>
      <Text style={styles.toggleText}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: COLORS.ashGrey, true: COLORS.deepBurgundy }}
        thumbColor={COLORS.white}
        accessibilityLabel={label}
      />
    </View>
  );
}

function SmallButton({ label, onPress, disabled }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.small, pressed && styles.pressed, disabled && styles.disabled]}
      accessibilityRole="button"
      accessibilityLabel={`Test ${label} vibration`}
    >
      <Text style={styles.smallText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.offWhite },
  flex: { flex: 1 },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.4 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 8 },
  back: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.ashGrey },
  title: { fontSize: 26, fontWeight: '700', color: COLORS.charcoal },
  content: { padding: 16, paddingBottom: 140, gap: 16 },
  section: { padding: 16, borderRadius: 18, borderWidth: 1.5, borderColor: COLORS.ashGrey, backgroundColor: COLORS.white, gap: 14 },
  sectionHead: { flexDirection: 'row', gap: 12 },
  sectionIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.burgundyTint },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.charcoal },
  sectionText: { marginTop: 2, fontSize: 14, lineHeight: 20, color: COLORS.muted },
  zoomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  round: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.deepBurgundy },
  zoomMid: { flex: 1, alignItems: 'center' },
  zoomValue: { fontSize: 28, fontWeight: '700', color: COLORS.charcoal },
  steps: { flexDirection: 'row', gap: 6, marginTop: 6 },
  step: { width: 18, height: 6, borderRadius: 3, backgroundColor: COLORS.ashGrey },
  stepOn: { backgroundColor: COLORS.deepBurgundy },
  link: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 44 },
  linkText: { fontSize: 15, fontWeight: '700', color: COLORS.deepBurgundy },
  modes: { gap: 10 },
  mode: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 12, borderRadius: 14, borderWidth: 1.5, borderColor: COLORS.ashGrey },
  modeOn: { borderWidth: 2.5, borderColor: COLORS.deepBurgundy, backgroundColor: COLORS.burgundyTint },
  modeTitle: { fontSize: 16, fontWeight: '700', color: COLORS.charcoal },
  modeText: { marginTop: 2, fontSize: 13, lineHeight: 18, color: COLORS.muted },
  swatches: { flexDirection: 'row', gap: 6, marginTop: 8 },
  swatch: { width: 26, height: 26, borderRadius: 13, borderWidth: 1, borderColor: 'rgba(41, 41, 41, 0.2)' },
  onTag: { fontSize: 13, fontWeight: '700', color: COLORS.deepBurgundy },
  toggle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 44 },
  toggleText: { flex: 1, fontSize: 15, color: COLORS.charcoal },
  testRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  small: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 20, borderWidth: 1.5, borderColor: COLORS.deepBurgundy },
  smallText: { fontSize: 14, fontWeight: '700', color: COLORS.deepBurgundy },
  note: { fontSize: 13, color: COLORS.muted },
  helpBox: { padding: 12, borderRadius: 12, backgroundColor: COLORS.softCyanTint },
  helpTitle: { fontSize: 14, fontWeight: '700', color: COLORS.charcoal },
  helpText: { marginTop: 4, fontSize: 14, lineHeight: 20, color: COLORS.charcoal },
  reset: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 48 },
  resetText: { fontSize: 15, fontWeight: '700', color: COLORS.deepBurgundy },
});
