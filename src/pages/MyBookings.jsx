import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, LogIn, MapPin, PlusCircle, Users } from 'lucide-react';
import { fetchUserBookings, isFirebaseConfigured } from '../firebase/config';

/**
 * Formats an Indian Rupee amount cleanly.
 *
 * @param {number} amount - Booking total price in INR.
 * @returns {string} Formatted currency string.
 */
function formatRupeeAmount(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

/**
 * My Bookings page showing trip reservations belonging to the currently signed-in user.
 *
 * @param {{
 *   currentUser: import('firebase/auth').User | null,
 *   isAuthChecking: boolean
 * }} props - Component props containing current Firebase auth state.
 * @returns {import('react').JSX.Element} Rendered My Bookings page.
 */
export default function MyBookings({ currentUser, isAuthChecking }) {
  const [bookingsList, setBookingsList] = useState([]);
  const [isLoadingBookings, setIsLoadingBookings] = useState(true);
  const [loadErrorMessage, setLoadErrorMessage] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadUserBookings() {
      if (isAuthChecking) {
        return;
      }

      if (!isFirebaseConfigured || !currentUser) {
        setBookingsList([]);
        setIsLoadingBookings(false);
        return;
      }

      setIsLoadingBookings(true);
      try {
        const fetchedBookings = await fetchUserBookings(currentUser.uid);
        if (isMounted) {
          setBookingsList(fetchedBookings);
          setLoadErrorMessage('');
        }
      } catch (error) {
        if (isMounted) {
          setLoadErrorMessage(
            error instanceof Error
              ? error.message
              : 'Unable to load your bookings from Firebase Firestore.'
          );
        }
      } finally {
        if (isMounted) {
          setIsLoadingBookings(false);
        }
      }
    }

    loadUserBookings();

    return () => {
      isMounted = false;
    };
  }, [currentUser, isAuthChecking]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-blue-700 uppercase">
            Reservations
          </p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">My Bookings</h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Review all confirmed trip bookings associated with your account.
          </p>
        </div>

        <Link
          to="/book"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors duration-200 hover:bg-blue-500"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          <span>Book Another Trip</span>
        </Link>
      </div>

      {!isFirebaseConfigured && (
        <div
          role="status"
          className="mt-8 rounded-2xl border border-sky-200 bg-sky-50/80 p-5 text-sm text-slate-800"
        >
          Configure your Firebase environment variables in <code className="font-mono">.env</code>{' '}
          to view bookings from Firestore.
        </div>
      )}

      {!isAuthChecking && isFirebaseConfigured && !currentUser && (
        <div className="mt-8 rounded-2xl border border-sky-100 bg-white p-10 text-center shadow-xs">
          <h2 className="text-lg font-bold text-slate-900">Sign in to view your bookings</h2>
          <p className="mt-2 text-sm text-slate-600">
            Your trip reservations are private to your account. Sign in or create an account to
            check your saved bookings.
          </p>
          <Link
            to="/login"
            state={{ from: '/bookings' }}
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-blue-500"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>Sign In / Sign Up</span>
          </Link>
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

      {currentUser && isLoadingBookings ? (
        <div className="mt-8 space-y-4">
          {[1, 2, 3].map((skeletonIndex) => (
            <div
              key={skeletonIndex}
              className="h-20 animate-pulse rounded-2xl border border-sky-100 bg-sky-50/70"
            />
          ))}
        </div>
      ) : (
        currentUser &&
        (bookingsList.length > 0 ? (
          <div className="mt-8 overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <caption className="sr-only">
                  List of your trip bookings with customer name, destination, travel date,
                  travelers, and total price
                </caption>
                <thead className="border-b border-sky-100 bg-sky-50/70 text-xs font-semibold tracking-wider text-blue-900 uppercase">
                  <tr>
                    <th scope="col" className="px-6 py-4">
                      Customer Name
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Destination
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Travel Date
                    </th>
                    <th scope="col" className="px-6 py-4">
                      People
                    </th>
                    <th scope="col" className="px-6 py-4 text-right">
                      Total Price
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-50">
                  {bookingsList.map((bookingRecord) => (
                    <tr
                      key={bookingRecord.id}
                      className="transition-colors duration-150 hover:bg-sky-50/40"
                    >
                      <td className="px-6 py-4 font-semibold text-slate-900">
                        {bookingRecord.customerName}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-blue-600" aria-hidden="true" />
                          <span>{bookingRecord.destinationName}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-blue-600" aria-hidden="true" />
                          <span>{bookingRecord.travelDate}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="h-4 w-4 text-blue-600" aria-hidden="true" />
                          <span>{bookingRecord.numberOfPeople}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-blue-700">
                        {formatRupeeAmount(bookingRecord.totalPrice)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          isFirebaseConfigured &&
          !loadErrorMessage && (
            <div className="mt-8 rounded-2xl border border-sky-100 bg-white p-10 text-center shadow-xs">
              <h2 className="text-lg font-bold text-slate-900">No bookings yet</h2>
              <p className="mt-2 text-sm text-slate-600">
                Once you submit a reservation on the Booking page, it will appear right here.
              </p>
              <Link
                to="/book"
                className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-blue-500"
              >
                Book Your First Trip
              </Link>
            </div>
          )
        ))
      )}
    </div>
  );
}
