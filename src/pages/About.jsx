import { Link } from 'react-router-dom';
import { Compass, Eye, HeartHandshake, Target } from 'lucide-react';

/**
 * About Us page presenting the website introduction, mission, and vision.
 *
 * @returns {import('react').JSX.Element} Rendered About Us page.
 */
export default function About() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-sky-100 bg-sky-50/60 p-8 sm:p-10">
        <p className="text-xs font-semibold tracking-wider text-blue-700 uppercase">
          About WanderIndia
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Making Travel Discovery Simple and Accessible
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600">
          WanderIndia is a lightweight Tourism Management System designed to help travelers explore
          iconic destinations, understand trip itineraries and package pricing, and book memorable
          holidays without complicated workflows.
        </p>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-sky-100 bg-white p-7 shadow-xs transition-shadow duration-200 hover:shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-100 text-blue-700">
            <Target className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-2xl font-bold text-slate-900">Our Mission</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            To provide travelers with clear, reliable destination details, transparent per-person
            pricing, and a fast online booking experience that takes the stress out of planning a
            trip.
          </p>
        </section>

        <section className="rounded-2xl border border-sky-100 bg-white p-7 shadow-xs transition-shadow duration-200 hover:shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-100 text-blue-700">
            <Eye className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-2xl font-bold text-slate-900">Our Vision</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            To inspire curious travelers everywhere to experience diverse landscapes, rich local
            cultures, and unforgettable adventures across India and around the world.
          </p>
        </section>
      </div>

      <section className="mt-8 rounded-2xl border border-sky-100 bg-white p-7 shadow-xs sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700">
              <HeartHandshake className="h-4 w-4" aria-hidden="true" />
              <span>Built for Simplicity</span>
            </div>
            <h2 className="mt-2 text-xl font-bold text-slate-900">
              Ready to plan your next getaway?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Browse our curated destinations or reach out to our team if you have any questions.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/explore"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-blue-500"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Explore Destinations</span>
            </Link>
            <Link
              to="/contact"
              className="inline-flex min-h-11 items-center rounded-xl border border-sky-200 bg-sky-50 px-5 py-2.5 text-sm font-semibold text-blue-800 transition-colors duration-200 hover:bg-sky-100"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
