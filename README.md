# WanderIndia — Tourism Management System

A clean, beginner-friendly Tourism Management System built with **React.js (Vite)**, **Tailwind CSS**, **React Router DOM**, **Lucide React**, and **Firebase Firestore**.

Users can explore Indian tourist destinations, inspect full trip details and activities, calculate total trip costs automatically, submit bookings without creating an account, view saved bookings, and send contact messages directly to Firestore.

---

## Features

- **Home Page (`/`)**: Hero banner, introduction, popular destinations loaded from Firestore, and travel highlights.
- **Explore Places (`/explore`)**: Displays all destinations from Firestore with a live search bar to filter by destination name.
- **Destination Details (`/destinations/:destinationId`)**: Fetches a single destination by Firestore document ID and displays its large photo, description, price per person, trip duration, available activities, and a **Book Now** button.
- **Login / Sign Up (`/login`)**: Email and Password authentication powered by Firebase Auth; guests trying to book a trip are redirected here and returned to `/book` automatically after signing in.
- **Book a Trip (`/book`)**: Protected booking form (requires sign-in) with live total price calculation (`price per person × number of people`), accessible validation, and Firestore persistence.
- **My Bookings (`/bookings`)**: Lists all bookings belonging to the signed-in user (`userId`, `customerName`, `destinationName`, `travelDate`, `numberOfPeople`, `totalPrice`).
- **About Us (`/about`)**: Website overview, Mission, and Vision.
- **Contact Us (`/contact`)**: Contact form that validates input and saves messages to Firestore.

---

## Technology Stack

- **Frontend**: React.js (Vite)
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **Icons**: Lucide React
- **Database & Auth**: Firebase Cloud Firestore + Firebase Email/Password Authentication (**100% Free Spark Plan** — no billing card, Cloud Functions, or Firebase Storage required)

---

## Project Structure

```text
├── firestore.rules                # Schema-validated Firestore security rules
├── scripts/
│   ├── sampleDestinations.json    # 7 sample Indian tourist destinations
│   └── seedDestinations.mjs       # One-command Firestore seeding script
├── src/
│   ├── components/
│   │   ├── DestinationCard.jsx    # Reusable destination preview card
│   │   ├── Footer.jsx             # Consistent site footer
│   │   └── Navbar.jsx             # Responsive navigation bar
│   ├── firebase/
│   │   └── config.js              # Firebase initialization & reusable Firestore helpers
│   ├── pages/
│   │   ├── About.jsx              # About Us, Mission, and Vision
│   │   ├── Booking.jsx            # Trip booking form with auto price calculation
│   │   ├── Contact.jsx            # Contact Us form saved to Firestore
│   │   ├── DestinationDetails.jsx # Detailed view fetched by Firestore document ID
│   │   ├── ExplorePlaces.jsx      # All destinations + search bar
│   │   ├── Home.jsx               # Hero + popular destinations + highlights
│   │   ├── Login.jsx              # Sign In & Create Account page (Firebase Auth)
│   │   └── MyBookings.jsx         # User-scoped bookings list fetched from Firestore
│   ├── App.jsx                    # Route definitions and page layout
│   ├── index.css                  # Tailwind CSS + accessible form/focus styles
│   └── main.jsx                   # React application entry point
├── .env.example                   # Template for Firebase Web App credentials
└── package.json
```

---

## Step 1: Install Dependencies

Make sure **Node.js 20+** is installed on your system, then run:

```bash
npm install
```

---

## Step 2: Create a Firebase Project, Enable Firestore & Email/Password Auth (Free Spark Plan)

> **Free Tier Note:** This project only uses **Cloud Firestore** and **Firebase Email/Password Authentication** (both included in Firebase's free **Spark Plan**: 50,000 reads/day, 20,000 writes/day, 1 GiB storage, 50,000 monthly active auth users). Do **not** enable Firebase Storage, Cloud Functions, or Phone SMS Auth — no billing account or Blaze upgrade is needed.

1. Open [Firebase Console](https://console.firebase.google.com/) and click **Add project**.
2. Enter a project name (for example, `tourism-management-system`) and finish creating the project.
3. In the left sidebar, open **Build → Firestore Database** and click **Create database**.
4. Choose a nearby region (such as `asia-south1` for India).
5. Select **Start in test mode** initially so you can easily add sample destination data, then click **Create**.
6. In the left sidebar, open **Build → Authentication → Get started**, click **Email/Password**, toggle **Enable** on, and click **Save**.

---

## Step 3: Connect React to Firebase (`.env`)

1. In Firebase Console, click the **Gear icon (Project settings)** → **Your apps** → click the **Web (`</>`)** icon.
2. Register your app (for example, `wanderindia-web`) and copy the `firebaseConfig` values shown on screen.
3. Copy `.env.example` to `.env` in the project root:

   ```bash
   cp .env.example .env
   ```

4. Paste your Firebase values into `.env`:

   ```env
   VITE_FIREBASE_API_KEY=your_actual_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
   VITE_FIREBASE_APP_ID=1:123456789012:web:abcdef123456
   ```

---

## Step 4: Add Sample Destination Data to Firestore

This app expects three Firestore collections:
- `destinations` (`name`, `location`, `description`, `image`, `price`, `duration`, `activities`)
- `bookings` (`userId`, `customerName`, `email`, `destinationName`, `travelDate`, `numberOfPeople`, `totalPrice`, `createdAt`)
- `contactMessages` (`name`, `email`, `message`, `createdAt`)

You only need to seed `destinations` — `bookings` and `contactMessages` are created automatically when users submit forms in the app.

### Option A: One-Command Seed Script (Recommended)

While your Firestore rules are in **test mode**, run:

```bash
npm run seed
```

This runs [`scripts/seedDestinations.mjs`](scripts/seedDestinations.mjs) and adds **7 sample Indian destinations** (`Manali`, `Goa`, `Jaipur`, `Kerala Backwaters`, `Rishikesh`, `Darjeeling`, and `Udaipur`) from [`scripts/sampleDestinations.json`](scripts/sampleDestinations.json).

### Option B: Add Manually in Firebase Console

1. Open **Firestore Database → Data** in Firebase Console.
2. Click **Start collection**, enter `destinations`, and click **Next**.
3. Create documents with fields matching [`scripts/sampleDestinations.json`](scripts/sampleDestinations.json):
   - `name` (`string`) — e.g., `Manali`
   - `location` (`string`) — e.g., `Himachal Pradesh, India`
   - `description` (`string`) — short trip description
   - `image` (`string`) — image URL
   - `price` (`number`) — e.g., `12500`
   - `duration` (`string`) — e.g., `4 Days / 3 Nights`
   - `activities` (`array` of `string`) — e.g., `["Solang Valley Snow Adventure", "Hadimba Temple Visit"]`

---

## Step 5: Publish Firestore Security Rules

After seeding your sample destinations, lock down your database so `destinations` is read-only from the browser and `bookings` / `contactMessages` validate required fields:

1. Open **Firestore Database → Rules** in Firebase Console.
2. Copy the contents of [`firestore.rules`](firestore.rules) and paste it into the editor.
3. Click **Publish**.

---

## Step 6: Run the Application

Start the local development server:

```bash
npm run dev
```

Open the local URL printed in the terminal (usually `http://localhost:5173`).

To create a production build:

```bash
npm run build
```

---

## Quick Presentation Guide (For College Viva)

- **How data flows**: React pages call reusable helper functions in `src/firebase/config.js`, which use the Firebase Modular Web SDK (`getDocs`, `getDoc`, `addDoc`, `query`, `orderBy`, `limit`) to talk directly to Cloud Firestore.
- **How routing works**: `src/App.jsx` uses `BrowserRouter` and `Routes` from `react-router-dom`. Clicking **View Details** navigates to `/destinations/:destinationId`, and clicking **Book Now** navigates to `/book?destination=...` so the selected place is pre-filled.
- **How total price is calculated**: `Booking.jsx` matches the selected destination's `price` and multiplies it dynamically by `numberOfPeople` whenever either input changes.
