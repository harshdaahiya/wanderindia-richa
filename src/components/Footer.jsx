import { Link } from 'react-router-dom';
import { Compass, Mail, MapPin, Phone } from 'lucide-react';

/**
 * Site-wide light minimalist footer with brand summary, quick links, and support info.
 *
 * @returns {import('react').JSX.Element} Footer landmark element.
 */
export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-sky-100 bg-sky-50/60 text-slate-600">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-lg font-bold text-slate-900"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-blue-700">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>WanderIndia</span>
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-600">
            Explore curated Indian destinations, compare tour packages, and reserve your next trip
            in just a few clicks.
          </p>
        </div>

        <div>
          <h2 className="text-xs font-semibold tracking-wider text-blue-900 uppercase">
            Quick Links
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to="/" className="transition-colors duration-150 hover:text-blue-700">
                Home
              </Link>
            </li>
            <li>
              <Link to="/explore" className="transition-colors duration-150 hover:text-blue-700">
                Explore Places
              </Link>
            </li>
            <li>
              <Link to="/book" className="transition-colors duration-150 hover:text-blue-700">
                Book a Trip
              </Link>
            </li>
            <li>
              <Link to="/bookings" className="transition-colors duration-150 hover:text-blue-700">
                My Bookings
              </Link>
            </li>
            <li>
              <Link to="/about" className="transition-colors duration-150 hover:text-blue-700">
                About Us
              </Link>
            </li>
            <li>
              <Link to="/contact" className="transition-colors duration-150 hover:text-blue-700">
                Contact Us
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold tracking-wider text-blue-900 uppercase">
            Travel Support
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
              <span>Connaught Place, New Delhi, India</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
              <span>support@wanderindia.example.com</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
              <span>+91 98765 43210</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-sky-100 bg-white/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <p>&copy; {currentYear} WanderIndia Tourism Management System. All rights reserved.</p>
          <p>Built with React, Tailwind CSS, and Firebase Firestore.</p>
        </div>
      </div>
    </footer>
  );
}
