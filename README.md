
https://github.com/user-attachments/assets/2556915c-6e2e-420e-aced-74234ee8ec6e
# RoommateIQ

**A mobile app that helps people find a room and compatible roommates, and helps homeowners list rooms and manage tenants.**

> **Frontend only.** This repository is the user-interface prototype, built with Expo and React Native for a Human-Computer Interaction (HCI) university course. There is **no backend and no database**. Every account, room, chat and review is sample data kept in memory, so changes reset when the app reloads.

<p align="center">
  <img src="docs/screenshots/roommate-home.jpg" width="190" alt="Room seeker Home" />
  <img src="docs/screenshots/roommate-search.jpg" width="190" alt="Search rooms and roommates" />
  <img src="docs/screenshots/owner-home.jpg" width="190" alt="Homeowner Home" />
  <img src="docs/screenshots/owner-rooms.jpg" width="190" alt="Homeowner Rooms" />
</p>

## Table of contents

- [Demo video](#demo-video)
- [One app, two sides](#one-app-two-sides)
- [Highlights](#highlights)
- [Quick start](#quick-start)
- [Demo accounts](#demo-accounts)
- [Project structure](#project-structure)
- [Design approach](#design-approach)
- [Built with](#built-with)
- [Known limits](#known-limits)
- [Credits](#credits)

## Demo video

<!-- Drag deliverables/RoommateIQ-
.mp4 into the GitHub editor here; GitHub turns it into a playable video link. -->

https://github.com/user-attachments/assets/70a2f477-26e8-4721-8e4a-acb65f52d285


**Walkthrough (about 2 minutes):** create an account in 3 steps, ID verification and the 7-question compatibility quiz, a short tour of the room seeker app, the accessibility features (floating menu, zoom, voice command, colour-vision modes, haptics), then the homeowner ("List a room") app.

## One app, two sides

After logging in you choose what brings you here, and you get the matching app:

| | **Find a room** (room seeker) | **List a room** (homeowner) |
|---|---|---|
| Home | Recommended rooms, compatible roommates, recent activity | Your rooms, top rated guests |
| Second tab | **Search**: rooms and roommates with filters | **Rooms**: your listings with filters |
| Third tab | **Household**: expenses, chores, maintenance | **Maintenance**: tenant requests and their progress |
| Messages | Chats with owners and roommates | Chats with tenants |
| Account | Profile, Roommate ID card, favourites, settings | Profile, key cards, earnings, reviews, settings |

### Highlights

- **Sign up in 3 short steps** (name on a door nameplate, key details, optional extras), then a **compatibility quiz** for room seekers: category, ID verification and seven short lifestyle questions.
- **Compatibility score** between people from the quiz answers (sleep, tidiness, noise, guests, smoking, chores, budget).
- **Room and roommate pages** with photos, ratings and reviews, a habit-by-habit comparison, and a booking flow (request, owner approves, move in).
- **Household tools** that unlock after move-in: split **expenses**, a weekly **chore** rota, and **maintenance** requests with a three-step progress bar (only the homeowner moves a request along).
- **List a room** with room photos for roommates and property photos plus documents for **verification**, so unverified rooms stay hidden.
- **Shared design on both sides:** same tab layout, cards, notifications page, dialogs and snackbars, so the two apps feel like one.
- **Accessibility:** zoom, voice commands, read-aloud, haptics and colour-vision modes (protanopia, deuteranopia, tritanopia), plus respect for the phone's "Reduce motion" setting.
- Small touches: a droplet-fill animation on the bottom bar, a parallax hero on Home, a door-and-key login and sign-up, tilting ID and room key cards.

## Quick start

You need [Node.js](https://nodejs.org) (LTS).

```bash
git clone https://github.com/Laiba-Atiq/RoommateIQ.git
cd RoommateIQ
npm install
npx expo start
```

- **On a phone:** install **Expo Go**, scan the QR code (same Wi-Fi). If it will not connect, use `npx expo start --tunnel`.
- **In the browser:** press `w` (or run `npm run web`). On a desktop browser the app is drawn inside a phone-sized frame.

### Demo accounts

Log in with either of these (password `12345678`). Any other email shows a "wrong details" error, as the real app would.

| Email | Role | Opens |
|---|---|---|
| `roommate@gmail.com` | Room seeker (already took the quiz) | Find a room |
| `homeowner@gmail.com` | Homeowner | List a room |

You can also use **Create account** to walk through sign-up and the compatibility quiz. In the Household tab, type the invite code `HOME24` to unlock the tools without booking a room first.

## Project structure

```
App.js                  Entry point and top-level screens
app.json                Expo configuration
assets/
  animations/           GIFs and Lottie animations
  images/
    brand/              Logo, icon, favicon
    people/             Sample profile photos (and larger "card" crops)
    rooms/              Sample room photos
    scenes/             Cloud and quiz illustrations
docs/
  navigation-flow.pdf   One-page diagram of how every screen connects
  screenshots/          Images used in this README
src/
  a11y/                 Zoom, voice commands, read-aloud, colour-vision modes
  components/           Shared UI: buttons, fields, chips, lists, dialogs, snackbars
  constants/            Colour palette, quiz questions, photo lookups
  hooks/                Small hooks (for example reduce-motion)
  navigation/           Roommate and homeowner tab and stack navigators
  screens/
    roommate/           Room seeker screens, data and store
    homeowner/          Homeowner screens, data and store
  services/             Mock login, profiles, favourites, household, chats
  utils/                Validation, match score, dialogs and snackbar helpers
```

## Design approach

The screens were designed and checked against the course's HCI principles: Nielsen's heuristics, Norman's design principles, Shneiderman's golden rules, Dix's screen-design guidance, universal design and Fitts' law. In practice that means:

- **Consistency:** both apps share components, headers, price format ("PKR 25,000/mo"), one Verified badge and one notifications page.
- **Colour is never the only signal.** Status, ratings and progress always come with an icon or words. Red is kept for errors and notification badges; green means verified or success.
- **Tap targets of at least 44 pt**, labels above fields, errors that say what to fix, and confirmations that can be cancelled or undone.
- **Recognition over recall:** filters show their counts, big photo cards, and one clear main action per screen.
- **Ethical choices:** terms are unticked by default and readable before agreeing, optional steps say so, and private details stay private until shared.

| Palette | Hex | Used for |
|---|---|---|
| Deep Burgundy | `#591C30` | Main actions, links, selection |
| Off White | `#FAFAFA` | Page background |
| Ash Grey | `#D9D9D9` | Borders, tiles |
| Charcoal | `#292929` | Text |
| Soft Cyan | `#A9DCE0` | Info, match and progress |
| Vermilion | `#C8381C` | Errors and notification badges only |

A full map of the screens is in [`docs/navigation-flow.pdf`](docs/navigation-flow.pdf).

## Built with

[Expo](https://expo.dev) SDK 58, React Native 0.88, React 19, React Navigation 7, `expo-image`, `expo-image-picker`, `expo-linear-gradient`, `expo-haptics`, `expo-speech`, `expo-sensors` and `lottie-react-native`.

## Known limits

- No backend: nothing is saved between sessions, and a room listed by a homeowner does not appear in the roommate app (they use separate sample data).
- Verification, payments, chat replies and notifications are simulated.
- Photo upload uses the device camera and gallery, so it works best on a phone.
- The sample people and rooms are made up.

## Credits

Built by Laiba Atiq and Saood Khan as part of a group HCI project.
