import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';

const FALLBACK_DESTINATION_IMAGE =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 450'><defs><linearGradient id='sky' x1='0' y1='0' x2='1' y2='1'><stop offset='0%25' stop-color='%23f0f9ff'/><stop offset='100%25' stop-color='%23bae6fd'/></linearGradient></defs><rect width='800' height='450' fill='url(%23sky)'/><path d='M0 360 L210 210 L390 320 L560 175 L800 340 L800 450 L0 450 Z' fill='%2338bdf8' opacity='0.28'/></svg>";

/**
 * Formats an Indian Rupee price amount cleanly for destination cards.
 *
 * @param {number} priceAmount - Numeric price per person in INR.
 * @returns {string} Formatted currency string (e.g., "₹12,500").
 */
function formatRupeePrice(priceAmount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(priceAmount) || 0);
}

/**
 * Reusable tourist destination card showing image, name, location, summary, price, and link.
 *
 * @param {{
 *   destination: {
 *     id: string,
 *     name: string,
 *     location: string,
 *     description: string,
 *     image: string,
 *     price: number
 *   }
 * }} props - Component props containing a Firestore destination object.
 * @returns {import('react').JSX.Element} Semantic `<article>` card element.
 */
export default function DestinationCard({ destination }) {
  const [hasImageError, setHasImageError] = useState(false);

  const imageSource =
    !hasImageError && destination.image ? destination.image : FALLBACK_DESTINATION_IMAGE;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-xs transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md">
      <img
        src={imageSource}
        alt={`${destination.name} in ${destination.location}`}
        loading="lazy"
        onError={() => setHasImageError(true)}
        className="aspect-video w-full bg-sky-50 object-cover"
      />

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold text-slate-900">{destination.name}</h3>
          <span className="shrink-0 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-blue-800 ring-1 ring-sky-200/70">
            {formatRupeePrice(destination.price)} / person
          </span>
        </div>

        <p className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-blue-700">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{destination.location}</span>
        </p>

        <p className="mt-3 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600">
          {destination.description}
        </p>

        <footer className="mt-5 border-t border-slate-100 pt-3.5">
          <Link
            to={`/destinations/${destination.id}`}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-sky-50 px-4 py-2.5 text-sm font-semibold text-blue-800 ring-1 ring-sky-200 transition-colors duration-200 hover:bg-blue-600 hover:text-white hover:ring-blue-600"
          >
            <span>
              View Details
              <span className="visually-hidden"> for {destination.name}</span>
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </footer>
      </div>
    </article>
  );
}
