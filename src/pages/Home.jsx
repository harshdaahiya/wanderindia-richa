import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import DestinationCard from '../components/DestinationCard';
import { fetchPopularDestinations, isFirebaseConfigured } from '../firebase/config';

const HERO_IMAGE_URL =
  'https://upload.wikimedia.org/wikipedia/commons/d/d5/Kerala_backwaters.jpg';

const FALLBACK_HERO_SVG =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 900'><defs><linearGradient id='heroBg' x1='0' y1='0' x2='1' y2='1'><stop offset='0%25' stop-color='%23ffffff'/><stop offset='100%25' stop-color='%23e0f2fe'/></linearGradient></defs><rect width='1600' height='900' fill='url(%23heroBg)'/></svg>";

const TRAVEL_HIGHLIGHTS = [
  {
    title: 'Curated Indian Getaways',
    description:
      'Handpicked hill stations, heritage cities, beaches, and spiritual retreats across India.',
    icon: MapPin,
  },
  {
    title: 'Transparent Package Pricing',
    description:
      'See clear per-person pricing and calculate your total trip cost before booking.',
    icon: Sparkles,
  },
  {
    title: 'Instant Trip Reservation',
    description:
      'Reserve your travel dates in seconds and review all saved bookings anytime.',
    icon: ShieldCheck,
  },
];

/**
 * Home page featuring a light minimalist hero banner, popular destinations, and highlights.
 *
 * @returns {import('react').JSX.Element} Rendered Home page.
 */
export default function Home() {
  const [popularDestinations, setPopularDestinations] = useState([]);
  const [isLoadingDestinations, setIsLoadingDestinations] = useState(true);
  const [loadErrorMessage, setLoadErrorMessage] = useState('');
  const [hasHeroImageError, setHasHeroImageError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadPopularDestinations() {
      if (!isFirebaseConfigured) {
        setIsLoadingDestinations(false);
        return;
      }

      try {
        const fetchedDestinations = await fetchPopularDestinations(4);
        if (isMounted) {
          setPopularDestinations(fetchedDestinations);
          setLoadErrorMessage('');
        }
      } catch (error) {
        if (isMounted) {
          setLoadErrorMessage(
            error instanceof Error
              ? error.message
              : 'Unable to load destinations from Firebase right now.'
          );
        }
      } finally {
        if (isMounted) {
          setIsLoadingDestinations(false);
        }
      }
    }

    loadPopularDestinations();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div>
      {/* Light minimalist hero section */}
      <section className="relative overflow-hidden border-b border-sky-100 bg-gradient-to-br from-white via-sky-50 to-blue-50">
        <img
          src={hasHeroImageError ? FALLBACK_HERO_SVG : HERO_IMAGE_URL}
          alt="Scenic backwaters and palm trees at sunset"
          fetchPriority="high"
          onError={() => setHasHeroImageError(true)}
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/85 to-sky-50/75"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-sky-100/90 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-blue-800 ring-1 ring-sky-200/80">
              <Compass className="h-4 w-4 text-blue-600" aria-hidden="true" />
              <span>Your Simple Travel Companion</span>
            </span>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Discover Beautiful Places Around the World
            </h1>

            <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
              Plan unforgettable journeys with WanderIndia. Browse scenic destinations, explore
              curated trip itineraries and activities, and book your next vacation effortlessly.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/explore"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-xs transition-all duration-200 hover:bg-blue-500"
              >
                <span>Explore Destinations</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/book"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-sky-200 bg-white/90 px-6 py-3 text-sm font-semibold text-blue-800 transition-all duration-200 hover:bg-sky-50"
              >
                <span>Book a Trip</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Popular destinations section */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wider text-blue-700 uppercase">
              Top Picks
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              Popular Destinations
            </h2>
          </div>

          <Link
            to="/explore"
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-blue-700 transition-colors duration-200 hover:text-blue-900 hover:underline"
          >
            <span>View all destinations</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {!isFirebaseConfigured && (
          <div
            role="status"
            className="mt-6 rounded-2xl border border-sky-200 bg-sky-50/80 p-5 text-sm text-slate-800"
          >
            <p className="font-semibold text-blue-900">Firebase setup required</p>
            <p className="mt-1 text-slate-600">
              Add your Firebase configuration keys in <code className="font-mono">.env</code> and
              run <code className="font-mono">npm run seed</code> to load popular destinations from
              Firestore. See <code className="font-mono">README.md</code> for step-by-step
              instructions.
            </p>
          </div>
        )}

        {loadErrorMessage && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-900"
          >
            {loadErrorMessage}
          </div>
        )}

        {isLoadingDestinations ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((skeletonIndex) => (
              <div
                key={skeletonIndex}
                className="h-80 animate-pulse rounded-2xl border border-sky-100 bg-sky-50/70"
              />
            ))}
          </div>
        ) : popularDestinations.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {popularDestinations.map((destinationItem) => (
              <DestinationCard key={destinationItem.id} destination={destinationItem} />
            ))}
          </div>
        ) : (
          isFirebaseConfigured &&
          !loadErrorMessage && (
            <div className="mt-8 rounded-2xl border border-sky-100 bg-sky-50/50 p-8 text-center">
              <p className="font-semibold text-slate-900">No destinations found in Firestore yet.</p>
              <p className="mt-1 text-sm text-slate-600">
                Run <code className="font-mono">npm run seed</code> or add sample documents to the{' '}
                <code className="font-mono">destinations</code> collection in Firebase Console.
              </p>
            </div>
          )
        )}
      </section>

      {/* Why choose us section */}
      <section className="border-t border-sky-100 bg-sky-50/50">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Simple Planning, Memorable Trips
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              Everything you need to explore places, check activities, and confirm your trip in one
              place.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {TRAVEL_HIGHLIGHTS.map((highlightItem) => {
              const IconComponent = highlightItem.icon;
              return (
                <div
                  key={highlightItem.title}
                  className="rounded-2xl border border-sky-100 bg-white p-6 shadow-xs transition-shadow duration-200 hover:shadow-sm"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-100 text-blue-700">
                    <IconComponent className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-slate-900">
                    {highlightItem.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {highlightItem.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
