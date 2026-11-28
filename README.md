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
assets/images/roommateiq-logo-v2.png    App logo
assets/animations/house-build.json      Welcome screen Lottie animation
src/
  screens/                Splash (3 s) -> Welcome -> EmailLogin / SignUp
  components/             Reusable UI (AuthButton, TextField, OptionChips, ScreenHeader)
  constants/colors.js     Colour palette — use these instead of hex codes
```
