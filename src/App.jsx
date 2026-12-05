import { useEffect, useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import ExplorePlaces from './pages/ExplorePlaces';
import DestinationDetails from './pages/DestinationDetails';
import Booking from './pages/Booking';
import MyBookings from './pages/MyBookings';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/Login';
import { subscribeToAuthChanges } from './firebase/config';

const ROUTE_PAGE_TITLES = {
  '/': 'Home | WanderIndia Tourism Management System',
  '/explore': 'Explore Destinations | WanderIndia',
  '/book': 'Book a Trip | WanderIndia',
  '/bookings': 'My Bookings | WanderIndia',
  '/about': 'About Us | WanderIndia',
  '/contact': 'Contact Us | WanderIndia',
  '/login': 'Sign In | WanderIndia',
};

/**
 * Updates the document title and resets scroll position on route navigation.
 *
 * @returns {null} Renders nothing visually.
 */
function RouteMetadataManager() {
  const currentLocation = useLocation();

  useEffect(() => {
    if (currentLocation.pathname.startsWith('/destinations/')) {
      document.title = 'Destination Details | WanderIndia';
    } else {
      document.title =
        ROUTE_PAGE_TITLES[currentLocation.pathname] || 'WanderIndia Tourism Management System';
    }
    window.scrollTo(0, 0);
  }, [currentLocation.pathname]);

  return null;
}

/**
 * Route guard that ensures guests sign in or sign up before opening the Booking page.
 *
 * @param {{
 *   currentUser: import('firebase/auth').User | null,
 *   isAuthChecking: boolean,
 *   children: import('react').ReactNode
 * }} props - Guard props.
 * @returns {import('react').JSX.Element} Protected child element, loading state, or redirect.
 */
function ProtectedBookingRoute({ currentUser, isAuthChecking, children }) {
  const currentLocation = useLocation();

  if (isAuthChecking) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="h-64 animate-pulse rounded-2xl border border-sky-100 bg-sky-50/70" />
      </div>
    );
  }

  if (!currentUser) {
    const requestedPath = `${currentLocation.pathname}${currentLocation.search}`;
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: requestedPath, reason: 'booking-auth-required' }}
      />
    );
  }

  return children;
}

/**
 * Fallback view displayed for unknown URLs.
 *
 * @returns {import('react').JSX.Element} Not-found page section.
 */
function NotFoundPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
      <div className="rounded-2xl border border-sky-100 bg-white p-10 shadow-xs">
        <h1 className="text-3xl font-bold text-slate-900">Page Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The page you requested does not exist. Return to the home page to keep exploring.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-blue-500"
        >
          Go to Home
        </Link>
      </div>
    </div>
  );
}

/**
 * Root application shell configuring authentication state, routes, and shared layout.
 *
 * @returns {import('react').JSX.Element} Application root component.
 */
export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);

  useEffect(() => {
    const unsubscribeAuth = subscribeToAuthChanges((authenticatedUser) => {
      setCurrentUser(authenticatedUser);
      setIsAuthChecking(false);
    });

    return () => {
      unsubscribeAuth();
    };
  }, []);

  return (
    <BrowserRouter>
      <RouteMetadataManager />
      <div className="flex min-h-dvh flex-col bg-slate-50/40 text-slate-800">
        <a
          href="#main-content"
          className="visually-hidden fixed top-3 left-3 z-50 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-md"
        >
          Skip to main content
        </a>

        <Navbar currentUser={currentUser} isAuthChecking={isAuthChecking} />

        <main id="main-content" className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<ExplorePlaces />} />
            <Route path="/destinations/:destinationId" element={<DestinationDetails />} />
            <Route
              path="/book"
              element={
                <ProtectedBookingRoute currentUser={currentUser} isAuthChecking={isAuthChecking}>
                  <Booking currentUser={currentUser} />
                </ProtectedBookingRoute>
              }
            />
            <Route
              path="/bookings"
              element={<MyBookings currentUser={currentUser} isAuthChecking={isAuthChecking} />}
            />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Login currentUser={currentUser} />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  );
}
