import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import DestinationCard from '../components/DestinationCard';
import { fetchAllDestinations, isFirebaseConfigured } from '../firebase/config';

/**
 * Explore Destinations page displaying all Firestore destinations with name search filtering.
 *
 * @returns {import('react').JSX.Element} Rendered Explore Places page.
 */
export default function ExplorePlaces() {
  const [destinationsList, setDestinationsList] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoadingDestinations, setIsLoadingDestinations] = useState(true);
  const [loadErrorMessage, setLoadErrorMessage] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadDestinations() {
      if (!isFirebaseConfigured) {
        setIsLoadingDestinations(false);
        return;
      }

      try {
        const fetchedDestinations = await fetchAllDestinations();
        if (isMounted) {
          setDestinationsList(fetchedDestinations);
          setLoadErrorMessage('');
        }
      } catch (error) {
        if (isMounted) {
          setLoadErrorMessage(
            error instanceof Error
              ? error.message
              : 'Could not load destinations from Firebase Firestore.'
          );
        }
      } finally {
        if (isMounted) {
          setIsLoadingDestinations(false);
        }
      }
    }

    loadDestinations();

    return () => {
      isMounted = false;
    };
  }, []);

  const normalizedQuery = searchTerm.trim().toLowerCase();
  const filteredDestinations = destinationsList.filter((destinationItem) =>
    destinationItem.name.toLowerCase().includes(normalizedQuery)
  );

  const handleSearchSubmit = (event) => {
    event.preventDefault();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex flex-col gap-6 rounded-2xl border border-sky-100 bg-sky-50/60 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-8">
        <div>
          <p className="text-xs font-semibold tracking-wider text-blue-700 uppercase">
            All Packages
          </p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">Explore Destinations</h1>
          <p className="mt-2 max-w-xl text-sm text-slate-600 sm:text-base">
            Browse every destination available in our catalog and view trip durations, prices, and
            activities.
          </p>
        </div>

        {/* Search form using semantic <search> landmark */}
        <search className="w-full sm:max-w-xs">
          <form onSubmit={handleSearchSubmit} className="flex flex-col gap-1.5">
            <label htmlFor="destination-search" className="text-sm font-semibold text-slate-800">
              Search by destination name
            </label>
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="destination-search"
                name="destinationSearch"
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="e.g., Manali, Goa, Jaipur"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                className="min-h-12 w-full rounded-xl border border-sky-200 bg-white py-2.5 pr-10 pl-10 text-slate-900 transition-colors duration-200 placeholder:text-slate-400"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label="Clear search"
                  className="absolute right-2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors duration-150 hover:bg-sky-50 hover:text-blue-700"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </form>
        </search>
      </div>

      {!isFirebaseConfigured && (
        <div
          role="status"
          className="mt-8 rounded-2xl border border-sky-200 bg-sky-50/80 p-5 text-sm text-slate-800"
        >
          <p className="font-semibold text-blue-900">Firebase is not configured yet</p>
          <p className="mt-1 text-slate-600">
            Configure <code className="font-mono">.env</code> and run{' '}
            <code className="font-mono">npm run seed</code> (instructions in{' '}
            <code className="font-mono">README.md</code>) to display destinations here.
          </p>
        </div>
      )}

      {loadErrorMessage && (
        <div
          role="alert"
          className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-900"
        >
          {loadErrorMessage}
        </div>
      )}

      {isLoadingDestinations ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((skeletonIndex) => (
            <div
              key={skeletonIndex}
              className="h-84 animate-pulse rounded-2xl border border-sky-100 bg-sky-50/70"
            />
          ))}
        </div>
      ) : filteredDestinations.length > 0 ? (
        <div className="mt-8">
          <p className="mb-4 text-sm text-slate-600">
            Showing {filteredDestinations.length}{' '}
            {filteredDestinations.length === 1 ? 'destination' : 'destinations'}
            {normalizedQuery ? ` matching "${searchTerm.trim()}"` : ''}
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDestinations.map((destinationItem) => (
              <DestinationCard key={destinationItem.id} destination={destinationItem} />
            ))}
          </div>
        </div>
      ) : (
        isFirebaseConfigured &&
        !loadErrorMessage && (
          <div className="mt-8 rounded-2xl border border-sky-100 bg-white p-10 text-center shadow-xs">
            <h2 className="text-lg font-bold text-slate-900">No matching destinations found</h2>
            <p className="mt-2 text-sm text-slate-600">
              {normalizedQuery
                ? `No destinations matched "${searchTerm.trim()}". Try clearing your search.`
                : 'No destinations have been added to Firestore yet.'}
            </p>
            {normalizedQuery && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-blue-500"
              >
                Show all destinations
              </button>
            )}
          </div>
        )
      )}
    </div>
  );
}
