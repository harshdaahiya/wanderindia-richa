import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Compass, LogIn, LogOut, Menu, User, X } from 'lucide-react';
import { logoutUserAccount } from '../firebase/config';

const NAVIGATION_ITEMS = [
  { label: 'Home', path: '/' },
  { label: 'Explore Places', path: '/explore' },
  { label: 'Book Trip', path: '/book' },
  { label: 'My Bookings', path: '/bookings' },
  { label: 'About Us', path: '/about' },
  { label: 'Contact Us', path: '/contact' },
];

/**
 * Generates consistent Tailwind classes for desktop and mobile navigation links.
 *
 * @param {{ isActive: boolean }} linkState - Active route state from React Router.
 * @returns {string} Space-separated CSS class list.
 */
function buildNavLinkClassName({ isActive }) {
  const baseClasses =
    'inline-flex items-center min-h-11 px-3 py-2 rounded-xl text-sm font-medium transition-colors duration-200';
  if (isActive) {
    return `${baseClasses} bg-sky-100/80 text-blue-900 font-semibold`;
  }
  return `${baseClasses} text-slate-600 hover:bg-sky-50 hover:text-blue-800`;
}

/**
 * Top navigation bar with brand identity, route links, auth controls, and mobile menu.
 *
 * @param {{
 *   currentUser: import('firebase/auth').User | null,
 *   isAuthChecking: boolean
 * }} props - Component props containing current Firebase auth state.
 * @returns {import('react').JSX.Element} Header and primary navigation landmark.
 */
export default function Navbar({ currentUser, isAuthChecking }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleToggleMenu = () => {
    setIsMobileMenuOpen((previousOpenState) => !previousOpenState);
  };

  const handleCloseMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleSignOut = async () => {
    try {
      await logoutUserAccount();
      setIsMobileMenuOpen(false);
      navigate('/');
    } catch {
      // Keep UI safe if sign-out fails while offline
    }
  };

  const userDisplayLabel = currentUser?.displayName || currentUser?.email || 'Traveler';

  return (
    <header className="sticky top-0 z-40 border-b border-sky-100 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          to="/"
          onClick={handleCloseMenu}
          className="inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-xl px-1 text-lg font-bold tracking-tight text-slate-900 transition-colors duration-200 hover:text-blue-700"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-blue-700">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>WanderIndia</span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {NAVIGATION_ITEMS.map((navigationItem) => (
            <NavLink
              key={navigationItem.path}
              to={navigationItem.path}
              end={navigationItem.path === '/'}
              className={buildNavLinkClassName}
            >
              {navigationItem.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop authentication controls */}
        <div className="hidden items-center gap-2 lg:flex">
          {!isAuthChecking &&
            (currentUser ? (
              <>
                <span
                  title={currentUser.email || ''}
                  className="inline-flex min-h-10 max-w-44 items-center gap-1.5 truncate rounded-xl border border-sky-100 bg-sky-50/70 px-3 py-1.5 text-xs font-semibold text-blue-900"
                >
                  <User className="h-3.5 w-3.5 shrink-0 text-blue-600" aria-hidden="true" />
                  <span className="truncate">{userDisplayLabel}</span>
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors duration-200 hover:bg-sky-50 hover:text-blue-800"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors duration-200 hover:bg-blue-500"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>Sign In</span>
              </Link>
            ))}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={handleToggleMenu}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-navigation"
          aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-sky-100 bg-sky-50/50 text-slate-700 transition-colors duration-200 hover:bg-sky-100 lg:hidden"
        >
          {isMobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Collapsible mobile navigation */}
      {isMobileMenuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile"
          className="border-t border-sky-100 bg-white px-4 py-3 lg:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAVIGATION_ITEMS.map((navigationItem) => (
              <li key={navigationItem.path}>
                <NavLink
                  to={navigationItem.path}
                  end={navigationItem.path === '/'}
                  onClick={handleCloseMenu}
                  className={({ isActive }) =>
                    `${buildNavLinkClassName({ isActive })} w-full`
                  }
                >
                  {navigationItem.label}
                </NavLink>
              </li>
            ))}
          </ul>

          {!isAuthChecking && (
            <div className="mt-3 border-t border-sky-100 pt-3">
              {currentUser ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 truncate text-sm font-semibold text-slate-800">
                    <User className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                    <span className="truncate">{userDisplayLabel}</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-semibold text-blue-800 transition-colors duration-200 hover:bg-sky-100"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={handleCloseMenu}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-blue-500"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span>Sign In / Sign Up</span>
                </Link>
              )}
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
