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
  screens/                Shared screens: Splash (2 s, tap to skip) -> Welcome -> Log in (door) / Create account (3 steps)
                          Log in -> Forgot password · Create account -> Terms / Privacy (Legal)
    homeowner/            Homeowner screens (Saood branch)
    roommate/             Roommate screens (Laiba branch)
  navigation/             HomeownerNavigator, RoommateNavigator, navigationRef
  services/auth.js        Mock login (homeowner@gmail.com / roommate@gmail.com, password 12345678)
  components/             Reusable UI: AuthButton, TextField, OptionChips, ScreenHeader, StepProgress,
                          TextLink, ErrorText, InfoNote, DoorScene (Log in / Sign up door),
                          ButtonAnimations, ComingSoon
  hooks/                  useReduceMotion (pauses animations when the phone's "Reduce motion" is on)
  utils/                  validation.js (shared form rules + messages), notify.js (alerts that also work on web)
  constants/colors.js     Colour palette — use these instead of hex codes
```

Frontend only for now: log in uses the mock accounts in `services/auth.js`; sign-up is simulated
(`fakeRequest` in `utils/validation.js`).

## Sign-up data (what we collect and where it's kept)

Create account has 3 steps; everything entered is saved with `registerUser()` in `src/services/auth.js`
(in memory until the backend exists) and shown on the Account tab.

| Step | Field | Required | Notes |
|------|-------|----------|-------|
| 1 Your name | Full name | Yes | Engraved on the door nameplate |
| 2 Your key | Email, CNIC, password, agree to terms | Yes | CNIC is used only to verify identity and is never shown |
| 3 About you | Age, city, gender | No ("Skip for now") | Age must be a number, 18 or older; city is picked or typed; gender includes "Prefer not to say" |

The room-seeker setup that follows (category, ID verification, compatibility quiz) is stored in
`src/services/seekerProfile.js`.

## Branches

- `main` – shared base (welcome, login, sign-up, navigation, auth). Shared changes go here first.
- `Saood` – homeowner frontend (`src/screens/homeowner`, `src/navigation/HomeownerNavigator.js`)
- `Laiba` – roommate frontend (`src/screens/roommate`, `src/navigation/RoommateNavigator.js`)

Keep role work inside your own folders so the branches merge cleanly.

## Design rules (from the HCI lectures)

- **Brand palette.** Off White pages, Ash Grey for borders, selected chips and icon tiles, Charcoal text,
  Soft Cyan only for info notes (`InfoNote`), Deep Burgundy only for the main action and links.
- **Red (vermilion) = errors only.** Links and secondary actions are burgundy + underlined. Green = success only.
- **Never colour alone.** Errors have a ⚠ icon + text, valid fields a ✓, selected chips a ✓.
- **Tap targets ≥ 44 pt.** Use `TextLink` for links and `AuthButton` for buttons.
- **Labels above fields; rules in helper text,** not placeholders.
- **Errors say what's wrong and how to fix it** (see `utils/validation.js`). Empty fields are flagged on submit, not on blur.
- **Every control has an accessibility label/role.** Animations respect `useReduceMotion`.
- **No dark patterns.** Checkboxes start unticked, documents are readable before agreeing, confirm before discarding data.
