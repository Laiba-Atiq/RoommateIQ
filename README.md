# RoommateIQ

React Native (Expo) frontend for RoommateIQ — a roommate-matching mobile app.

## Run it on your phone (Expo Go)

1. Install [Node.js](https://nodejs.org) (LTS) and the **Expo Go** app on your phone.
2. Open this folder in VS Code, then in the VS Code terminal run:
   ```
   npm install
   npx expo start
   ```
3. Scan the QR code with Expo Go (Android) or the Camera app (iPhone).
   Your phone and computer must be on the same Wi-Fi. If it won't connect, use `npx expo start --tunnel`.

## Folder structure

```
App.js                    Entry point + navigation (all screens registered here)
index.js                  Registers the app with Expo
app.json                  Expo config (name, icon, colours)
assets/images/roommateiq-logo-v2.png      App logo
assets/animations/cozy-homecoming.gif     Welcome screen animation (played with expo-image)
src/
  screens/     Splash (2 s, tap to skip) -> Welcome -> Log in (door) / Create account (key, 3 steps)
               Log in -> Forgot password · Create account -> Terms / Privacy (Legal)
  components/  AuthButton, TextField, OptionChips, ScreenHeader, StepProgress, TextLink, ErrorText
  hooks/       useReduceMotion (pauses animations when the phone's "Reduce motion" is on)
  utils/       validation.js (shared form rules + messages), notify.js (alerts that also work on web)
  constants/colors.js     Colour palette: use these instead of hex codes
```

Frontend only for now: logins and sign-ups are simulated (`fakeRequest` in `utils/validation.js`).

## Design rules (from the HCI lectures)

- **Red (vermilion) = errors only.** Links and secondary actions are burgundy + underlined. Green = success only.
- **Never colour alone.** Errors have a ⚠ icon + text, valid fields a ✓, selected chips a ✓.
- **Tap targets ≥ 44 pt.** Use `TextLink` for links and `AuthButton` for buttons.
- **Labels above fields; rules in helper text,** not placeholders.
- **Errors say what's wrong and how to fix it** (see `utils/validation.js`). Empty fields are flagged on submit, not on blur.
- **Every control has an accessibility label/role.** Animations respect `useReduceMotion`.
- **No dark patterns.** Checkboxes start unticked, documents are readable before agreeing, confirm before discarding data.
