import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarCheck, CheckCircle2, Clock, IndianRupee, MapPin } from 'lucide-react';
import { fetchDestinationById, isFirebaseConfigured } from '../firebase/config';

const FALLBACK_DETAIL_IMAGE =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 675'><defs><linearGradient id='detailBg' x1='0' y1='0' x2='1' y2='1'><stop offset='0%25' stop-color='%23f0f9ff'/><stop offset='100%25' stop-color='%23bae6fd'/></linearGradient></defs><rect width='1200' height='675' fill='url(%23detailBg)'/></svg>";

/**
 * Formats an Indian Rupee amount cleanly.
 *
 * @param {number} priceAmount - Numeric price per person.
 * @returns {string} Formatted currency string.
 */
function formatRupeePrice(priceAmount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(priceAmount) || 0);
}

/**
 * Destination Details page showing full trip information fetched by Firestore document ID.
 *
 * @returns {import('react').JSX.Element} Rendered Destination Details page.
 */
export default function DestinationDetails() {
  const { destinationId } = useParams();
  const [destinationRecord, setDestinationRecord] = useState(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(true);
  const [loadErrorMessage, setLoadErrorMessage] = useState('');
  const [hasImageError, setHasImageError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadDestinationDetails() {
      if (!isFirebaseConfigured) {
        setIsLoadingDetails(false);
        return;
      }

      setIsLoadingDetails(true);
      try {
        const fetchedRecord = await fetchDestinationById(destinationId);
        if (isMounted) {
          setDestinationRecord(fetchedRecord);
          setLoadErrorMessage('');
        }
      } catch (error) {
        if (isMounted) {
          setLoadErrorMessage(
            error instanceof Error
              ? error.message
              : 'Unable to load destination details from Firebase.'
          );
        }
      } finally {
        if (isMounted) {
          setIsLoadingDetails(false);
        }
      }
    }

    loadDestinationDetails();

    return () => {
      isMounted = false;
    };
  }, [destinationId]);

  if (isLoadingDetails) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="h-96 animate-pulse rounded-2xl bg-sky-50" />
      </div>
    );
  }

  if (!isFirebaseConfigured) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-sky-200 bg-sky-50/80 p-6 text-slate-800">
          <h1 className="text-xl font-bold text-slate-900">Firebase Setup Required</h1>
          <p className="mt-2 text-sm text-slate-600">
            Please configure your <code className="font-mono">.env</code> file to fetch destination
            details from Firestore.
          </p>
        </div>
      </div>
    );
  }

  if (loadErrorMessage) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-900">
          <h1 className="text-xl font-bold">Unable to load destination</h1>
          <p className="mt-2 text-sm">{loadErrorMessage}</p>
          <Link
            to="/explore"
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-blue-500"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Explore Places</span>
          </Link>
        </div>
      </div>
    );
  }

  if (!destinationRecord) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center sm:px-6">
        <div className="rounded-2xl border border-sky-100 bg-white p-10 shadow-xs">
          <h1 className="text-2xl font-bold text-slate-900">Destination Not Found</h1>
          <p className="mt-2 text-sm text-slate-600">
            The destination you are looking for may have been removed or does not exist.
          </p>
          <Link
            to="/explore"
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-blue-500"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Browse All Destinations</span>
          </Link>
        </div>
      </div>
    );
  }

  const heroSource =
    !hasImageError && destinationRecord.image ? destinationRecord.image : FALLBACK_DETAIL_IMAGE;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link
        to="/explore"
        className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-blue-700 transition-colors duration-200 hover:text-blue-900 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to Explore Places</span>
      </Link>

      <article className="mt-4 overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-xs">
        <img
          src={heroSource}
          alt={`${destinationRecord.name}, ${destinationRecord.location}`}
          fetchPriority="high"
          onError={() => setHasImageError(true)}
          className="aspect-video max-h-[460px] w-full bg-sky-50 object-cover"
        />

        <div className="p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-sky-100 pb-6 md:flex-row md:items-center">
            <div>
              <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700">
                <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{destinationRecord.location}</span>
              </p>
              <h1 className="mt-1 text-3xl font-extrabold text-slate-900 sm:text-4xl">
                {destinationRecord.name}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-xl border border-sky-100 bg-sky-50/70 px-4 py-3 text-slate-900">
                <p className="text-xs font-medium text-blue-700 uppercase">Price per person</p>
                <p className="mt-0.5 flex items-center text-xl font-bold">
                  <IndianRupee className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
                  <span>{formatRupeePrice(destinationRecord.price).replace('₹', '')}</span>
                </p>
              </div>

              <div className="rounded-xl border border-sky-100 bg-sky-50/70 px-4 py-3 text-slate-900">
                <p className="text-xs font-medium text-blue-700 uppercase">Trip Duration</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-base font-bold">
                  <Clock className="h-4 w-4 text-blue-600" aria-hidden="true" />
                  <span>{destinationRecord.duration}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <h2 className="text-xl font-bold text-slate-900">About This Destination</h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                {destinationRecord.description}
              </p>

              <h2 className="mt-8 text-xl font-bold text-slate-900">Available Activities</h2>
              {destinationRecord.activities.length > 0 ? (
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {destinationRecord.activities.map((activityName) => (
                    <li
                      key={activityName}
                      className="flex items-center gap-2.5 rounded-xl border border-sky-100 bg-sky-50/50 px-4 py-3 text-sm font-medium text-slate-800"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                      <span>{activityName}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-slate-600">
                  Custom sightseeing and local experiences included in this package.
                </p>
              )}
            </div>

            <aside className="self-start rounded-2xl border border-sky-100 bg-sky-50/60 p-6">
              <h2 className="text-lg font-bold text-slate-900">Ready to Travel?</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Reserve your seats for <strong>{destinationRecord.name}</strong> and choose your
                preferred travel date and group size.
              </p>

              <Link
                to={`/book?destination=${encodeURIComponent(destinationRecord.name)}`}
                className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors duration-200 hover:bg-blue-500"
              >
                <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                <span>Book Now</span>
              </Link>
            </aside>
          </div>
        </div>
      </article>
    </div>
  );
}
