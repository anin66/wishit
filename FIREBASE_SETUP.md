# Connect WishIt to Firebase (Google Login + Cloud Firestore Database)

Follow these 4 quick steps (~3 minutes) to turn on **Google Sign-In** and **permanent Cloud Firestore sync** across both of your phones and laptops:

## Step 1: Create a Firebase Project
1. Open [Firebase Console](https://console.firebase.google.com/) and click **Add project** (e.g., `wishit-couples`).
2. Disable Google Analytics if you don't need it and click **Create project**.

## Step 2: Enable Google Sign-In
1. In the left sidebar, go to **Build → Authentication → Get started**.
2. Open the **Sign-in method** tab → click **Google** → toggle **Enable** → pick your support email → **Save**.
3. *(When deploying to Vercel later)*: Go to **Authentication → Settings → Authorized domains** and add your `your-app.vercel.app` domain. (`localhost` is already authorized automatically.)

## Step 3: Create Cloud Firestore Database & Rules
1. In the left sidebar, go to **Build → Firestore Database → Create database**.
2. Pick your nearest region and start in **Production mode** (or Test mode).
3. Go to the **Rules** tab and paste the contents of `firestore.rules` from this repo, then click **Publish**.

## Step 4: Connect Your App Keys (Choose Either Way)

### Option A — Instant In-App Paste (Fastest for Local Testing)
1. In Firebase Console, click the **Gear icon → Project settings → Your apps → Web (`</>`)** → register app `wishit-web`.
2. Copy the `firebaseConfig` object.
3. Open WishIt → paste it directly into **"Paste Firebase Config Snippet"** on the sign-in screen (or inside **Settings ⚙️ → Connect Firebase Database**)!

### Option B — `.env.local` & Vercel (Best for Production)
Copy `.env.example` to `.env.local` and fill in your values:
```env
NEXT_PUBLIC_FIREBASE_API_KEY=AIza...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef
```
Add those same environment variables in **Vercel → Project Settings → Environment Variables** before deploying!
