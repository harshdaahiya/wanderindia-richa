import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp } from 'firebase/app';
import { doc, getFirestore, setDoc } from 'firebase/firestore';

const currentDirectory = dirname(fileURLToPath(import.meta.url));
const sampleDataPath = resolve(currentDirectory, 'sampleDestinations.json');

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

/**
 * Verifies that required Firebase environment variables are present before seeding.
 *
 * @returns {void}
 * @throws {Error} When required `.env` variables are missing or still placeholders.
 */
function ensureSeedConfiguration() {
  const requiredKeys = [
    firebaseConfig.apiKey,
    firebaseConfig.authDomain,
    firebaseConfig.projectId,
    firebaseConfig.appId,
  ];

  const isValid = requiredKeys.every(
    (configValue) =>
      typeof configValue === 'string' &&
      configValue.trim().length > 0 &&
      !configValue.startsWith('your_')
  );

  if (!isValid) {
    throw new Error(
      'Missing Firebase config in .env. Copy .env.example to .env and fill in your Firebase keys first.'
    );
  }
}

/**
 * Seeds sample Indian tourist destinations into the Firestore `destinations` collection.
 *
 * @async
 * @returns {Promise<void>} Resolves once all sample documents have been written.
 */
async function seedSampleDestinations() {
  ensureSeedConfiguration();

  const firebaseApplication = initializeApp(firebaseConfig);
  const firestoreDatabase = getFirestore(firebaseApplication);
  const sampleDestinations = JSON.parse(readFileSync(sampleDataPath, 'utf-8'));

  console.log(`Seeding ${sampleDestinations.length} destinations into Firestore...`);

  for (const destinationEntry of sampleDestinations) {
    const { slug, ...destinationPayload } = destinationEntry;
    await setDoc(doc(firestoreDatabase, 'destinations', slug), destinationPayload);
    console.log(`  - Saved "${destinationPayload.name}" (${slug})`);
  }

  console.log('All sample destinations seeded successfully.');
  process.exit(0);
}

seedSampleDestinations().catch((error) => {
  console.error('Failed to seed destinations:', error.message);
  process.exit(1);
});
