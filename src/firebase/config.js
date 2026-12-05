import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

/**
 * Checks whether all required Firebase configuration values are present and replaced
 * from the example template placeholders.
 *
 * @returns {boolean} True when Firebase environment variables appear configured.
 */
function checkFirebaseConfiguration() {
  const requiredValues = [
    firebaseConfig.apiKey,
    firebaseConfig.authDomain,
    firebaseConfig.projectId,
    firebaseConfig.appId,
  ];

  return requiredValues.every((configValue) => {
    if (typeof configValue !== 'string') {
      return false;
    }
    const trimmedValue = configValue.trim();
    return trimmedValue.length > 0 && !trimmedValue.startsWith('your_');
  });
}

/**
 * Indicates whether the Firebase Web SDK has valid environment configuration.
 *
 * @type {boolean}
 */
export const isFirebaseConfigured = checkFirebaseConfiguration();

const firebaseApplication = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;

/**
 * Shared Firestore database instance, or null when `.env` is not yet configured.
 *
 * @type {import('firebase/firestore').Firestore | null}
 */
export const firestoreDatabase = firebaseApplication ? getFirestore(firebaseApplication) : null;

/**
 * Shared Firebase Auth instance, or null when `.env` is not yet configured.
 *
 * @type {import('firebase/auth').Auth | null}
 */
export const firebaseAuth = firebaseApplication ? getAuth(firebaseApplication) : null;

const DESTINATIONS_COLLECTION = 'destinations';
const BOOKINGS_COLLECTION = 'bookings';
const CONTACT_MESSAGES_COLLECTION = 'contactMessages';

/**
 * Ensures Firestore is ready before running any database read or write.
 *
 * @returns {import('firebase/firestore').Firestore} Active Firestore instance.
 * @throws {Error} When Firebase environment variables have not been configured.
 */
function requireFirestoreDatabase() {
  if (!firestoreDatabase) {
    throw new Error(
      'Firebase is not configured yet. Copy .env.example to .env and add your Firebase Web App keys.'
    );
  }
  return firestoreDatabase;
}

/**
 * Ensures Firebase Auth is ready before running any authentication call.
 *
 * @returns {import('firebase/auth').Auth} Active Firebase Auth instance.
 * @throws {Error} When Firebase environment variables have not been configured.
 */
function requireFirebaseAuth() {
  if (!firebaseAuth) {
    throw new Error(
      'Firebase is not configured yet. Copy .env.example to .env and add your Firebase Web App keys.'
    );
  }
  return firebaseAuth;
}

/**
 * Converts Firebase Authentication error codes into clear user-facing messages.
 *
 * @param {unknown} error - Caught error object from Firebase Auth.
 * @returns {string} Friendly error description.
 */
export function getFriendlyAuthErrorMessage(error) {
  const errorCode =
    error && typeof error === 'object' && 'code' in error ? String(error.code) : '';

  switch (errorCode) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. Please check your credentials and try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few moments and try again.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled in Firebase Console yet.';
    default:
      return error instanceof Error
        ? error.message
        : 'Authentication failed. Please try again.';
  }
}

/**
 * Subscribes to Firebase Authentication state changes.
 *
 * @param {(currentUser: import('firebase/auth').User | null) => void} onUserChanged - Callback invoked on auth changes.
 * @returns {() => void} Unsubscribe cleanup function.
 */
export function subscribeToAuthChanges(onUserChanged) {
  if (!firebaseAuth) {
    onUserChanged(null);
    return () => {};
  }

  return onAuthStateChanged(firebaseAuth, onUserChanged);
}

/**
 * Creates a new user account using Email and Password and saves their display name.
 *
 * @async
 * @param {{ fullName: string, email: string, password: string }} registrationDetails - New account credentials.
 * @returns {Promise<import('firebase/auth').User>} Newly registered Firebase user.
 * @throws {Error} When Firebase is not configured or registration fails.
 */
export async function registerUserAccount({ fullName, email, password }) {
  const activeAuth = requireFirebaseAuth();
  const userCredential = await createUserWithEmailAndPassword(
    activeAuth,
    email.trim(),
    password
  );

  const trimmedName = fullName.trim();
  if (trimmedName) {
    await updateProfile(userCredential.user, { displayName: trimmedName });
  }

  return userCredential.user;
}

/**
 * Signs in an existing user using Email and Password.
 *
 * @async
 * @param {{ email: string, password: string }} loginDetails - Existing account credentials.
 * @returns {Promise<import('firebase/auth').User>} Signed-in Firebase user.
 * @throws {Error} When Firebase is not configured or sign-in fails.
 */
export async function loginUserAccount({ email, password }) {
  const activeAuth = requireFirebaseAuth();
  const userCredential = await signInWithEmailAndPassword(activeAuth, email.trim(), password);
  return userCredential.user;
}

/**
 * Signs out the currently authenticated Firebase user.
 *
 * @async
 * @returns {Promise<void>} Resolves once sign-out completes.
 * @throws {Error} When Firebase is not configured or sign-out fails.
 */
export async function logoutUserAccount() {
  const activeAuth = requireFirebaseAuth();
  await signOut(activeAuth);
}

/**
 * Normalizes a Firestore destination document into a consistent plain object.
 *
 * @param {import('firebase/firestore').QueryDocumentSnapshot | import('firebase/firestore').DocumentSnapshot} destinationSnapshot - Firestore snapshot.
 * @returns {{
 *   id: string,
 *   name: string,
 *   location: string,
 *   description: string,
 *   image: string,
 *   price: number,
 *   duration: string,
 *   activities: string[]
 * }} Normalized destination record.
 */
function normalizeDestinationSnapshot(destinationSnapshot) {
  const rawData = destinationSnapshot.data() || {};
  const parsedPrice = Number(rawData.price);

  return {
    id: destinationSnapshot.id,
    name: typeof rawData.name === 'string' ? rawData.name : 'Unnamed Destination',
    location: typeof rawData.location === 'string' ? rawData.location : 'India',
    description: typeof rawData.description === 'string' ? rawData.description : '',
    image: typeof rawData.image === 'string' ? rawData.image : '',
    price: Number.isFinite(parsedPrice) && parsedPrice >= 0 ? parsedPrice : 0,
    duration: typeof rawData.duration === 'string' ? rawData.duration : 'Flexible',
    activities: Array.isArray(rawData.activities)
      ? rawData.activities.filter((activityItem) => typeof activityItem === 'string')
      : [],
  };
}

/**
 * Fetches all tourist destinations stored in the Firestore `destinations` collection.
 *
 * @async
 * @returns {Promise<Array<{
 *   id: string,
 *   name: string,
 *   location: string,
 *   description: string,
 *   image: string,
 *   price: number,
 *   duration: string,
 *   activities: string[]
 * }>>} List of all tourist destinations sorted alphabetically by name.
 * @throws {Error} When Firebase is not configured or the Firestore request fails.
 */
export async function fetchAllDestinations() {
  const activeDatabase = requireFirestoreDatabase();
  const destinationsQuery = query(
    collection(activeDatabase, DESTINATIONS_COLLECTION),
    orderBy('name', 'asc')
  );
  const querySnapshot = await getDocs(destinationsQuery);

  return querySnapshot.docs.map((destinationDocument) =>
    normalizeDestinationSnapshot(destinationDocument)
  );
}

/**
 * Fetches a limited number of popular tourist destinations for the Home page.
 *
 * @async
 * @param {number} [maximumCount=4] - Maximum number of destinations to retrieve.
 * @returns {Promise<Array<{
 *   id: string,
 *   name: string,
 *   location: string,
 *   description: string,
 *   image: string,
 *   price: number,
 *   duration: string,
 *   activities: string[]
 * }>>} List of popular destinations.
 * @throws {Error} When Firebase is not configured or the Firestore request fails.
 */
export async function fetchPopularDestinations(maximumCount = 4) {
  const activeDatabase = requireFirestoreDatabase();
  const popularQuery = query(
    collection(activeDatabase, DESTINATIONS_COLLECTION),
    orderBy('name', 'asc'),
    limit(maximumCount)
  );
  const querySnapshot = await getDocs(popularQuery);

  return querySnapshot.docs.map((destinationDocument) =>
    normalizeDestinationSnapshot(destinationDocument)
  );
}

/**
 * Fetches a single tourist destination by its Firestore document ID.
 *
 * @async
 * @param {string} destinationId - Firestore document ID of the destination.
 * @returns {Promise<{
 *   id: string,
 *   name: string,
 *   location: string,
 *   description: string,
 *   image: string,
 *   price: number,
 *   duration: string,
 *   activities: string[]
 * } | null>} Matching destination object, or null if not found.
 * @throws {Error} When Firebase is not configured, destinationId is missing, or the query fails.
 */
export async function fetchDestinationById(destinationId) {
  if (!destinationId || typeof destinationId !== 'string') {
    throw new Error('A valid destination ID is required.');
  }

  const activeDatabase = requireFirestoreDatabase();
  const destinationReference = doc(activeDatabase, DESTINATIONS_COLLECTION, destinationId);
  const destinationSnapshot = await getDoc(destinationReference);

  if (!destinationSnapshot.exists()) {
    return null;
  }

  return normalizeDestinationSnapshot(destinationSnapshot);
}

/**
 * Saves a new trip booking record owned by the currently signed-in user.
 *
 * @async
 * @param {{
 *   customerName: string,
 *   email: string,
 *   destinationName: string,
 *   travelDate: string,
 *   numberOfPeople: number,
 *   totalPrice: number
 * }} bookingDetails - Validated booking payload.
 * @returns {Promise<string>} Newly created Firestore booking document ID.
 * @throws {Error} When the user is not signed in, Firebase is unconfigured, or the write fails.
 */
export async function createBookingRecord(bookingDetails) {
  const activeDatabase = requireFirestoreDatabase();
  const activeAuth = requireFirebaseAuth();
  const signedInUser = activeAuth.currentUser;

  if (!signedInUser) {
    throw new Error('You must be signed in to confirm a booking.');
  }

  const createdDocumentReference = await addDoc(collection(activeDatabase, BOOKINGS_COLLECTION), {
    userId: signedInUser.uid,
    customerName: bookingDetails.customerName.trim(),
    email: bookingDetails.email.trim(),
    destinationName: bookingDetails.destinationName.trim(),
    travelDate: bookingDetails.travelDate,
    numberOfPeople: Number(bookingDetails.numberOfPeople),
    totalPrice: Number(bookingDetails.totalPrice),
    createdAt: serverTimestamp(),
  });

  return createdDocumentReference.id;
}

/**
 * Fetches all bookings belonging to the signed-in user, sorted newest first on the client
 * so no composite Firestore index configuration is needed.
 *
 * @async
 * @param {string} userId - Authenticated Firebase user UID.
 * @returns {Promise<Array<{
 *   id: string,
 *   userId: string,
 *   customerName: string,
 *   email: string,
 *   destinationName: string,
 *   travelDate: string,
 *   numberOfPeople: number,
 *   totalPrice: number,
 *   createdAt: Date | null
 * }>>} List of user-owned booking records.
 * @throws {Error} When userId is missing, Firebase is unconfigured, or the query fails.
 */
export async function fetchUserBookings(userId) {
  if (!userId || typeof userId !== 'string') {
    throw new Error('Sign in to view your bookings.');
  }

  const activeDatabase = requireFirestoreDatabase();
  const userBookingsQuery = query(
    collection(activeDatabase, BOOKINGS_COLLECTION),
    where('userId', '==', userId)
  );
  const querySnapshot = await getDocs(userBookingsQuery);

  const normalizedBookings = querySnapshot.docs.map((bookingDocument) => {
    const rawData = bookingDocument.data() || {};
    const parsedPeople = Number(rawData.numberOfPeople);
    const parsedTotal = Number(rawData.totalPrice);
    const createdTimestamp =
      rawData.createdAt && typeof rawData.createdAt.toDate === 'function'
        ? rawData.createdAt.toDate()
        : null;

    return {
      id: bookingDocument.id,
      userId: typeof rawData.userId === 'string' ? rawData.userId : '',
      customerName: typeof rawData.customerName === 'string' ? rawData.customerName : 'Guest',
      email: typeof rawData.email === 'string' ? rawData.email : '',
      destinationName:
        typeof rawData.destinationName === 'string' ? rawData.destinationName : 'Unknown',
      travelDate: typeof rawData.travelDate === 'string' ? rawData.travelDate : '',
      numberOfPeople: Number.isFinite(parsedPeople) ? parsedPeople : 1,
      totalPrice: Number.isFinite(parsedTotal) ? parsedTotal : 0,
      createdAt: createdTimestamp,
    };
  });

  return normalizedBookings.sort((firstBooking, secondBooking) => {
    const firstTime = firstBooking.createdAt ? firstBooking.createdAt.getTime() : 0;
    const secondTime = secondBooking.createdAt ? secondBooking.createdAt.getTime() : 0;
    return secondTime - firstTime;
  });
}

/**
 * Saves a visitor inquiry to the Firestore `contactMessages` collection.
 *
 * @async
 * @param {{
 *   name: string,
 *   email: string,
 *   message: string
 * }} contactDetails - Validated contact message payload.
 * @returns {Promise<string>} Newly created Firestore contact message document ID.
 * @throws {Error} When Firebase is not configured or the write fails.
 */
export async function createContactMessage(contactDetails) {
  const activeDatabase = requireFirestoreDatabase();
  const createdDocumentReference = await addDoc(
    collection(activeDatabase, CONTACT_MESSAGES_COLLECTION),
    {
      name: contactDetails.name.trim(),
      email: contactDetails.email.trim(),
      message: contactDetails.message.trim(),
      createdAt: serverTimestamp(),
    }
  );

  return createdDocumentReference.id;
}
