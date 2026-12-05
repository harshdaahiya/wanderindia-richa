import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarCheck, CheckCircle2, Users } from 'lucide-react';
import {
  createBookingRecord,
  fetchAllDestinations,
  isFirebaseConfigured,
} from '../firebase/config';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Formats an Indian Rupee amount cleanly.
 *
 * @param {number} amount - Amount in INR.
 * @returns {string} Formatted INR currency string.
 */
function formatRupeeAmount(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

/**
 * Returns today's date in YYYY-MM-DD format for native date input minimum constraint.
 *
 * @returns {string} ISO calendar date string.
 */
function getTodayIsoDate() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Validates all booking form fields and returns per-field error messages.
 *
 * @param {{
 *   customerName: string,
 *   email: string,
 *   destinationName: string,
 *   travelDate: string,
 *   numberOfPeople: string | number
 * }} formValues - Current booking form values.
 * @returns {Record<string, string>} Map of invalid field names to error messages.
 */
function validateBookingFields(formValues) {
  const validationErrors = {};
  const todayDate = getTodayIsoDate();

  if (formValues.customerName.trim().length < 2) {
    validationErrors.customerName = 'Please enter your full name (at least 2 characters).';
  }

  if (!EMAIL_PATTERN.test(formValues.email.trim())) {
    validationErrors.email = 'Enter an email address in the format you@example.com.';
  }

  if (!formValues.destinationName) {
    validationErrors.destinationName = 'Please select a destination from the list.';
  }

  if (!formValues.travelDate) {
    validationErrors.travelDate = 'Please choose your preferred travel date.';
  } else if (formValues.travelDate < todayDate) {
    validationErrors.travelDate = 'Travel date cannot be in the past.';
  }

  const parsedPeopleCount = Number(formValues.numberOfPeople);
  if (!Number.isInteger(parsedPeopleCount) || parsedPeopleCount < 1 || parsedPeopleCount > 50) {
    validationErrors.numberOfPeople = 'Enter a whole number of travelers between 1 and 50.';
  }

  return validationErrors;
}

/**
 * Trip Booking page for signed-in users that loads Firestore destinations,
 * computes total price live, validates inputs, and saves owner-scoped bookings.
 *
 * @param {{ currentUser: import('firebase/auth').User | null }} props - Component props.
 * @returns {import('react').JSX.Element} Rendered Booking page.
 */
export default function Booking({ currentUser }) {
  const [searchParams] = useSearchParams();
  const preselectedDestination = searchParams.get('destination') || '';

  const [destinationsList, setDestinationsList] = useState([]);
  const [isLoadingDestinations, setIsLoadingDestinations] = useState(true);
  const [destinationsError, setDestinationsError] = useState('');

  const [formValues, setFormValues] = useState({
    customerName: currentUser?.displayName || '',
    email: currentUser?.email || '',
    destinationName: preselectedDestination,
    travelDate: '',
    numberOfPeople: 1,
  });
  const [touchedFields, setTouchedFields] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitErrorMessage, setSubmitErrorMessage] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const customerNameRef = useRef(null);
  const emailRef = useRef(null);
  const destinationRef = useRef(null);
  const travelDateRef = useRef(null);
  const peopleCountRef = useRef(null);

  useEffect(() => {
    if (!currentUser) {
      return;
    }
    setFormValues((previousValues) => ({
      ...previousValues,
      customerName: previousValues.customerName || currentUser.displayName || '',
      email: previousValues.email || currentUser.email || '',
    }));
  }, [currentUser]);

  useEffect(() => {
    let isMounted = true;

    async function loadDestinationsForSelect() {
      if (!isFirebaseConfigured) {
        setIsLoadingDestinations(false);
        return;
      }

      try {
        const fetchedDestinations = await fetchAllDestinations();
        if (isMounted) {
          setDestinationsList(fetchedDestinations);
          setDestinationsError('');
          setFormValues((previousValues) => {
            if (previousValues.destinationName) {
              return previousValues;
            }
            const firstDestination = fetchedDestinations[0];
            return firstDestination
              ? { ...previousValues, destinationName: firstDestination.name }
              : previousValues;
          });
        }
      } catch (error) {
        if (isMounted) {
          setDestinationsError(
            error instanceof Error
              ? error.message
              : 'Could not load destinations from Firebase.'
          );
        }
      } finally {
        if (isMounted) {
          setIsLoadingDestinations(false);
        }
      }
    }

    loadDestinationsForSelect();

    return () => {
      isMounted = false;
    };
  }, []);

  const selectedDestinationRecord = destinationsList.find(
    (destinationItem) => destinationItem.name === formValues.destinationName
  );
  const pricePerPerson = selectedDestinationRecord ? selectedDestinationRecord.price : 0;
  const numericTravelers = Math.max(1, Math.min(50, Number(formValues.numberOfPeople) || 1));
  const calculatedTotalPrice = pricePerPerson * numericTravelers;

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    const updatedValues = { ...formValues, [name]: value };
    setFormValues(updatedValues);

    if (fieldErrors[name]) {
      const nextErrors = validateBookingFields(updatedValues);
      setFieldErrors((previousErrors) => ({
        ...previousErrors,
        [name]: nextErrors[name] || '',
      }));
    }
  };

  const handleFieldBlur = (event) => {
    const { name } = event.target;
    setTouchedFields((previousTouched) => ({ ...previousTouched, [name]: true }));
    const nextErrors = validateBookingFields(formValues);
    setFieldErrors((previousErrors) => ({
      ...previousErrors,
      [name]: nextErrors[name] || '',
    }));
  };

  const focusFirstInvalidControl = (errorsMap) => {
    const fieldOrder = [
      ['customerName', customerNameRef],
      ['email', emailRef],
      ['destinationName', destinationRef],
      ['travelDate', travelDateRef],
      ['numberOfPeople', peopleCountRef],
    ];

    for (const [fieldKey, fieldReference] of fieldOrder) {
      if (errorsMap[fieldKey] && fieldReference.current) {
        fieldReference.current.focus();
        break;
      }
    }
  };

  const handleBookingSubmit = async (event) => {
    event.preventDefault();
    setSubmitErrorMessage('');

    const validationErrors = validateBookingFields(formValues);
    setTouchedFields({
      customerName: true,
      email: true,
      destinationName: true,
      travelDate: true,
      numberOfPeople: true,
    });
    setFieldErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      focusFirstInvalidControl(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const bookingId = await createBookingRecord({
        customerName: formValues.customerName,
        email: formValues.email,
        destinationName: formValues.destinationName,
        travelDate: formValues.travelDate,
        numberOfPeople: Number(formValues.numberOfPeople),
        totalPrice: calculatedTotalPrice,
      });

      setConfirmedBooking({
        id: bookingId,
        customerName: formValues.customerName.trim(),
        destinationName: formValues.destinationName,
        travelDate: formValues.travelDate,
        numberOfPeople: Number(formValues.numberOfPeople),
        totalPrice: calculatedTotalPrice,
      });

      setFormValues((previousValues) => ({
        ...previousValues,
        travelDate: '',
        numberOfPeople: 1,
      }));
      setTouchedFields({});
      setFieldErrors({});
    } catch (error) {
      setSubmitErrorMessage(
        error instanceof Error
          ? error.message
          : 'Failed to save your booking. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const todayMinimumDate = getTodayIsoDate();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold tracking-wider text-blue-700 uppercase">
          Trip Reservation
        </p>
        <h1 className="mt-1 text-3xl font-bold text-slate-900">Book Your Trip</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
          Fill in your travel details below. Your total price is calculated automatically based on
          the destination and number of travelers.
        </p>
      </div>

      {!isFirebaseConfigured && (
        <div
          role="status"
          className="mt-6 rounded-2xl border border-sky-200 bg-sky-50/80 p-5 text-sm text-slate-800"
        >
          Configure your Firebase keys in <code className="font-mono">.env</code> before submitting
          a booking to Firestore.
        </div>
      )}

      {destinationsError && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-900"
        >
          {destinationsError}
        </div>
      )}

      {confirmedBooking && (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-6 text-emerald-950 shadow-xs"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold">Booking Confirmed!</h2>
              <p className="mt-1 text-sm text-emerald-900">
                Thank you, <strong>{confirmedBooking.customerName}</strong>! Your trip to{' '}
                <strong>{confirmedBooking.destinationName}</strong> on{' '}
                <strong>{confirmedBooking.travelDate}</strong> for{' '}
                <strong>{confirmedBooking.numberOfPeople}</strong>{' '}
                {confirmedBooking.numberOfPeople === 1 ? 'person' : 'people'} (Total:{' '}
                <strong>{formatRupeeAmount(confirmedBooking.totalPrice)}</strong>) has been saved.
              </p>
              <Link
                to="/bookings"
                className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-blue-500"
              >
                View My Bookings
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <form
          onSubmit={handleBookingSubmit}
          noValidate
          aria-labelledby="booking-form-heading"
          className="rounded-2xl border border-sky-100 bg-white p-6 shadow-xs sm:p-8 lg:col-span-2"
        >
          <h2 id="booking-form-heading" className="text-xl font-bold text-slate-900">
            Traveler Information
          </h2>

          {submitErrorMessage && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
            >
              {submitErrorMessage}
            </div>
          )}

          <div className="mt-6 space-y-5">
            {/* Customer Name */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="customerName" className="text-sm font-semibold text-slate-800">
                Customer Name <span aria-hidden="true" className="text-red-500">*</span>
              </label>
              <input
                ref={customerNameRef}
                id="customerName"
                name="customerName"
                type="text"
                autoComplete="name"
                required
                value={formValues.customerName}
                onChange={handleFieldChange}
                onBlur={handleFieldBlur}
                placeholder="e.g., Aarav Sharma"
                aria-invalid={Boolean(touchedFields.customerName && fieldErrors.customerName)}
                aria-describedby={
                  touchedFields.customerName && fieldErrors.customerName
                    ? 'customerName-error'
                    : undefined
                }
                className={`field-control min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-slate-900 transition-colors duration-200 ${
                  touchedFields.customerName && fieldErrors.customerName ? 'field-invalid' : ''
                }`}
              />
              {touchedFields.customerName && fieldErrors.customerName && (
                <p id="customerName-error" className="text-sm text-red-600">
                  Error: {fieldErrors.customerName}
                </p>
              )}
            </div>

            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-sm font-semibold text-slate-800">
                Email Address <span aria-hidden="true" className="text-red-500">*</span>
              </label>
              <span id="email-hint" className="text-xs text-slate-500">
                Format: you@example.com
              </span>
              <input
                ref={emailRef}
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={formValues.email}
                onChange={handleFieldChange}
                onBlur={handleFieldBlur}
                placeholder="aarav@example.com"
                aria-invalid={Boolean(touchedFields.email && fieldErrors.email)}
                aria-describedby={
                  touchedFields.email && fieldErrors.email ? 'email-hint email-error' : 'email-hint'
                }
                className={`field-control min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-slate-900 transition-colors duration-200 ${
                  touchedFields.email && fieldErrors.email ? 'field-invalid' : ''
                }`}
              />
              {touchedFields.email && fieldErrors.email && (
                <p id="email-error" className="text-sm text-red-600">
                  Error: {fieldErrors.email}
                </p>
              )}
            </div>

            {/* Selected Destination */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="destinationName" className="text-sm font-semibold text-slate-800">
                Selected Destination <span aria-hidden="true" className="text-red-500">*</span>
              </label>
              <select
                ref={destinationRef}
                id="destinationName"
                name="destinationName"
                required
                disabled={isLoadingDestinations || destinationsList.length === 0}
                value={formValues.destinationName}
                onChange={handleFieldChange}
                onBlur={handleFieldBlur}
                aria-invalid={Boolean(touchedFields.destinationName && fieldErrors.destinationName)}
                aria-describedby={
                  touchedFields.destinationName && fieldErrors.destinationName
                    ? 'destinationName-error'
                    : undefined
                }
                className={`field-control min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-slate-900 transition-colors duration-200 ${
                  touchedFields.destinationName && fieldErrors.destinationName
                    ? 'field-invalid'
                    : ''
                }`}
              >
                {isLoadingDestinations ? (
                  <option value="">Loading destinations...</option>
                ) : destinationsList.length === 0 ? (
                  <option value="">No destinations available</option>
                ) : (
                  <>
                    <option value="">Choose a destination</option>
                    {destinationsList.map((destinationItem) => (
                      <option key={destinationItem.id} value={destinationItem.name}>
                        {destinationItem.name} ({destinationItem.location}) -{' '}
                        {formatRupeeAmount(destinationItem.price)}/person
                      </option>
                    ))}
                  </>
                )}
              </select>
              {touchedFields.destinationName && fieldErrors.destinationName && (
                <p id="destinationName-error" className="text-sm text-red-600">
                  Error: {fieldErrors.destinationName}
                </p>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {/* Travel Date */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="travelDate" className="text-sm font-semibold text-slate-800">
                  Travel Date <span aria-hidden="true" className="text-red-500">*</span>
                </label>
                <input
                  ref={travelDateRef}
                  id="travelDate"
                  name="travelDate"
                  type="date"
                  min={todayMinimumDate}
                  required
                  value={formValues.travelDate}
                  onChange={handleFieldChange}
                  onBlur={handleFieldBlur}
                  aria-invalid={Boolean(touchedFields.travelDate && fieldErrors.travelDate)}
                  aria-describedby={
                    touchedFields.travelDate && fieldErrors.travelDate
                      ? 'travelDate-error'
                      : undefined
                  }
                  className={`field-control min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-slate-900 transition-colors duration-200 ${
                    touchedFields.travelDate && fieldErrors.travelDate ? 'field-invalid' : ''
                  }`}
                />
                {touchedFields.travelDate && fieldErrors.travelDate && (
                  <p id="travelDate-error" className="text-sm text-red-600">
                    Error: {fieldErrors.travelDate}
                  </p>
                )}
              </div>

              {/* Number of People */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="numberOfPeople" className="text-sm font-semibold text-slate-800">
                  Number of People <span aria-hidden="true" className="text-red-500">*</span>
                </label>
                <input
                  ref={peopleCountRef}
                  id="numberOfPeople"
                  name="numberOfPeople"
                  type="number"
                  min="1"
                  max="50"
                  step="1"
                  required
                  value={formValues.numberOfPeople}
                  onChange={handleFieldChange}
                  onBlur={handleFieldBlur}
                  aria-invalid={Boolean(touchedFields.numberOfPeople && fieldErrors.numberOfPeople)}
                  aria-describedby={
                    touchedFields.numberOfPeople && fieldErrors.numberOfPeople
                      ? 'numberOfPeople-error'
                      : undefined
                  }
                  className={`field-control min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-slate-900 transition-colors duration-200 ${
                    touchedFields.numberOfPeople && fieldErrors.numberOfPeople
                      ? 'field-invalid'
                      : ''
                  }`}
                />
                {touchedFields.numberOfPeople && fieldErrors.numberOfPeople && (
                  <p id="numberOfPeople-error" className="text-sm text-red-600">
                    Error: {fieldErrors.numberOfPeople}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-xs transition-colors duration-200 hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <CalendarCheck className="h-4 w-4" aria-hidden="true" />
              <span>{isSubmitting ? 'Saving Booking...' : 'Confirm Trip Booking'}</span>
            </button>
          </div>
        </form>

        {/* Live Price Summary Sidebar */}
        <aside className="self-start rounded-2xl border border-sky-100 bg-sky-50/60 p-6">
          <h2 className="text-lg font-bold text-slate-900">Fare Summary</h2>

          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-2 border-b border-sky-100 pb-3">
              <dt className="text-slate-600">Destination</dt>
              <dd className="font-semibold text-slate-900">
                {selectedDestinationRecord ? selectedDestinationRecord.name : 'Not selected'}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2 border-b border-sky-100 pb-3">
              <dt className="text-slate-600">Price per person</dt>
              <dd className="font-semibold text-slate-900">{formatRupeeAmount(pricePerPerson)}</dd>
            </div>

            <div className="flex items-center justify-between gap-2 border-b border-sky-100 pb-3">
              <dt className="flex items-center gap-1.5 text-slate-600">
                <Users className="h-4 w-4 text-blue-600" aria-hidden="true" />
                <span>Travelers</span>
              </dt>
              <dd className="font-semibold text-slate-900">{numericTravelers}</dd>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1 text-base">
              <dt className="font-bold text-slate-900">Total Price</dt>
              <dd className="text-xl font-extrabold text-blue-700">
                {formatRupeeAmount(calculatedTotalPrice)}
              </dd>
            </div>
          </dl>

          <p className="mt-4 text-xs leading-relaxed text-slate-500">
            Total price updates automatically as you change the destination or number of people.
          </p>
        </aside>
      </div>
    </div>
  );
}
