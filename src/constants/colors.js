// RoommateIQ colour palette — Minimal · Modern · Trustworthy
// Import these everywhere instead of hard-coding hex values.
//
// Colour rules (HCI lectures: colour conventions + universal design):
//  - Red (vermilion) means ERROR / WARNING only. Never use it for links or decoration.
//  - Green means SUCCESS only.
//  - Colour is never the only signal: always pair it with an icon, text or shape.
//  - Soft Cyan is a light, low-contrast blue: use it only as a background fill
//    (selected states), never for text or critical information.
const COLORS = {
  // Brand palette
  deepBurgundy: '#591C30', // Primary brand · Main buttons · Links
  vermilion: '#C8381C', // ERRORS ONLY (darkened from #E44728 for 4.5:1 text contrast)
  softCyan: '#A9DCE0', // Selected-state fills · Compatibility backgrounds
  softCyanTint: '#EAF6F7', // very light Soft Cyan for info notes
  cyanDeep: '#3E8C93', // outline for Soft Cyan shapes so they stand out on Off White (3:1+)
  ashGrey: '#D9D9D9', // Borders · Dividers · Secondary surfaces
  offWhite: '#FAFAFA', // Main background · Cards
  charcoal: '#292929', // Headings · Body text

  // Interaction states (pressed / hovered) for burgundy controls
  burgundyPressed: '#43142A', // primary button while pressed
  burgundyTint: '#F4E9ED', // outline button while pressed / hovered
  warmLight: '#FFD27A', // light glowing through the opening door (Welcome Log in button)
  // Log in "front door" scene (match the door illustrations)
  brassInk: '#4A2F12', // name engraved on the brass nameplate
  brass: '#D2A85C', // brass fittings drawn on the door (padlock)

  // Supporting tones
  success: '#2E7D4F', // Success / valid input only (always with a ✓ icon)
  muted: '#5E5E5E', // Secondary text, helper text, placeholders (≥ 4.5:1 on offWhite)
  disabled: '#9E9E9E', // Disabled controls
  white: '#FFFFFF',
};

export default COLORS;
