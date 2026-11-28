# WishIt — Couples Wishlist & Together Studio 💖

A playful, cartoonic, mobile-first web app for couples to create wishes for each other, secretly reserve & grant gifts with confetti celebrations, and study/work side-by-side with a synced Pomodoro timer & cozy Web-Audio soundscapes.

## Features Implemented
- **Animated Cartoon Intro Splash**: Choreographed opening sequence with Mochi Bear, Boba Bunny, Crowned Kitty, and a popping gift box (replayable anytime from Couple Space Settings).
- **Wishes Board & Gifting Ring**: Add wishes with categories, priority tags, prices, and notes; secretly **Reserve** or **Buy & Grant** partner wishes with confetti & Love Coins; live SVG **Couple Wish Stash** donut chart.
- **Co-Study & Work Together Studio**: Synced Pomodoro / Deep Work timer, real synthesized Web-Audio focus soundscapes (Lo-Fi Rain, Deep Focus, Cozy Cafe), live partner desk mood status, instant floating sticker nudges, and shared couple to-do checklist.
- **Connect Lounge (Chat & Call Preview)**: Instagram/WhatsApp-style couple chat with embedded wish cards, emoji reactions, playable voice-note preview, and Voice/Video call preview modal (camera-ready).
- **Instant Dual-Partner Testing**: Tap the partner pill in the header (`Swap`) or open two browser tabs to test both sides with real-time `BroadcastChannel` + `localStorage` sync.

## Local Development
```bash
npm install
npm run dev
```

## Connecting Firebase Firestore (Phase 2)
1. Copy `.env.example` to `.env.local`.
2. Fill in your `NEXT_PUBLIC_FIREBASE_*` keys from the Firebase Console.
3. Enable Firestore Database in your Firebase project. `src/lib/store.tsx` automatically switches from local sync to live `onSnapshot` / `setDoc` cloud sync across devices.

## Deploying to Vercel
Push this repository to GitHub and import it on Vercel — Next.js App Router builds and deploys automatically.
