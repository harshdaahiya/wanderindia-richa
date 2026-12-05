import { useRef, useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { createContactMessage, isFirebaseConfigured } from '../firebase/config';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates all Contact Us form fields and returns error messages for invalid inputs.
 *
 * @param {{ name: string, email: string, message: string }} formValues - Current contact fields.
 * @returns {Record<string, string>} Field-to-error-message map.
 */
function validateContactFields(formValues) {
  const validationErrors = {};

  if (formValues.name.trim().length < 2) {
    validationErrors.name = 'Please enter your name (at least 2 characters).';
  }

  if (!EMAIL_PATTERN.test(formValues.email.trim())) {
    validationErrors.email = 'Enter an email address in the format you@example.com.';
  }

  if (formValues.message.trim().length < 10) {
    validationErrors.message = 'Please enter a message of at least 10 characters.';
  }

  return validationErrors;
}

/**
 * Contact Us page that saves visitor messages directly to Firestore `contactMessages`.
 *
 * @returns {import('react').JSX.Element} Rendered Contact Us page.
 */
export default function Contact() {
  const [formValues, setFormValues] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [touchedFields, setTouchedFields] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitErrorMessage, setSubmitErrorMessage] = useState('');
  const [isMessageSent, setIsMessageSent] = useState(false);

  const nameInputRef = useRef(null);
  const emailInputRef = useRef(null);
  const messageInputRef = useRef(null);

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    const updatedValues = { ...formValues, [name]: value };
    setFormValues(updatedValues);

    if (fieldErrors[name]) {
      const nextErrors = validateContactFields(updatedValues);
      setFieldErrors((previousErrors) => ({
        ...previousErrors,
        [name]: nextErrors[name] || '',
      }));
    }
  };

  const handleFieldBlur = (event) => {
    const { name } = event.target;
    setTouchedFields((previousTouched) => ({ ...previousTouched, [name]: true }));
    const nextErrors = validateContactFields(formValues);
    setFieldErrors((previousErrors) => ({
      ...previousErrors,
      [name]: nextErrors[name] || '',
    }));
  };

  const focusFirstInvalidControl = (errorsMap) => {
    const fieldOrder = [
      ['name', nameInputRef],
      ['email', emailInputRef],
      ['message', messageInputRef],
    ];

    for (const [fieldKey, fieldReference] of fieldOrder) {
      if (errorsMap[fieldKey] && fieldReference.current) {
        fieldReference.current.focus();
        break;
      }
    }
  };

  const handleContactSubmit = async (event) => {
    event.preventDefault();
    setSubmitErrorMessage('');
    setIsMessageSent(false);

    const validationErrors = validateContactFields(formValues);
    setTouchedFields({ name: true, email: true, message: true });
    setFieldErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      focusFirstInvalidControl(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await createContactMessage(formValues);
      setIsMessageSent(true);
      setFormValues({ name: '', email: '', message: '' });
      setTouchedFields({});
      setFieldErrors({});
    } catch (error) {
      setSubmitErrorMessage(
        error instanceof Error
          ? error.message
          : 'Could not send your message. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold tracking-wider text-blue-700 uppercase">Get in Touch</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-900">Contact Us</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
          Have a question about a destination or upcoming trip? Send us a message and we will get
          back to you soon.
        </p>
      </div>

      {!isFirebaseConfigured && (
        <div
          role="status"
          className="mt-6 rounded-2xl border border-sky-200 bg-sky-50/80 p-5 text-sm text-slate-800"
        >
          Configure your Firebase environment variables in <code className="font-mono">.env</code>{' '}
          to save contact messages in Firestore.
        </div>
      )}

      {isMessageSent && (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5 text-sm text-emerald-950"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
          <div>
            <p className="font-bold">Message sent successfully!</p>
            <p className="mt-0.5 text-emerald-900">
              Thank you for contacting WanderIndia. Your inquiry has been saved in Firebase
              Firestore.
            </p>
          </div>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <form
          onSubmit={handleContactSubmit}
          noValidate
          aria-labelledby="contact-form-heading"
          className="rounded-2xl border border-sky-100 bg-white p-6 shadow-xs sm:p-8 lg:col-span-2"
        >
          <h2 id="contact-form-heading" className="text-xl font-bold text-slate-900">
            Send a Message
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
            {/* Name */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="contact-name" className="text-sm font-semibold text-slate-800">
                Name <span aria-hidden="true" className="text-red-500">*</span>
              </label>
              <input
                ref={nameInputRef}
                id="contact-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={formValues.name}
                onChange={handleFieldChange}
                onBlur={handleFieldBlur}
                placeholder="Your full name"
                aria-invalid={Boolean(touchedFields.name && fieldErrors.name)}
                aria-describedby={
                  touchedFields.name && fieldErrors.name ? 'contact-name-error' : undefined
                }
                className={`field-control min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-slate-900 transition-colors duration-200 ${
                  touchedFields.name && fieldErrors.name ? 'field-invalid' : ''
                }`}
              />
              {touchedFields.name && fieldErrors.name && (
                <p id="contact-name-error" className="text-sm text-red-600">
                  Error: {fieldErrors.name}
                </p>
              )}
            </div>

            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="contact-email" className="text-sm font-semibold text-slate-800">
                Email <span aria-hidden="true" className="text-red-500">*</span>
              </label>
              <span id="contact-email-hint" className="text-xs text-slate-500">
                Format: you@example.com
              </span>
              <input
                ref={emailInputRef}
                id="contact-email"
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
                placeholder="you@example.com"
                aria-invalid={Boolean(touchedFields.email && fieldErrors.email)}
                aria-describedby={
                  touchedFields.email && fieldErrors.email
                    ? 'contact-email-hint contact-email-error'
                    : 'contact-email-hint'
                }
                className={`field-control min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-slate-900 transition-colors duration-200 ${
                  touchedFields.email && fieldErrors.email ? 'field-invalid' : ''
                }`}
              />
              {touchedFields.email && fieldErrors.email && (
                <p id="contact-email-error" className="text-sm text-red-600">
                  Error: {fieldErrors.email}
                </p>
              )}
            </div>

            {/* Message */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="contact-message" className="text-sm font-semibold text-slate-800">
                Message <span aria-hidden="true" className="text-red-500">*</span>
              </label>
              <textarea
                ref={messageInputRef}
                id="contact-message"
                name="message"
                rows={4}
                required
                minLength={10}
                value={formValues.message}
                onChange={handleFieldChange}
                onBlur={handleFieldBlur}
                placeholder="Write your question or travel inquiry here..."
                aria-invalid={Boolean(touchedFields.message && fieldErrors.message)}
                aria-describedby={
                  touchedFields.message && fieldErrors.message ? 'contact-message-error' : undefined
                }
                className={`field-control w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 transition-colors duration-200 ${
                  touchedFields.message && fieldErrors.message ? 'field-invalid' : ''
                }`}
              />
              {touchedFields.message && fieldErrors.message && (
                <p id="contact-message-error" className="text-sm text-red-600">
                  Error: {fieldErrors.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-xs transition-colors duration-200 hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{isSubmitting ? 'Sending Message...' : 'Submit Message'}</span>
            </button>
          </div>
        </form>

        <aside className="self-start rounded-2xl border border-sky-100 bg-sky-50/60 p-6">
          <h2 className="text-lg font-bold text-slate-900">Reach Us Directly</h2>
          <ul className="mt-4 space-y-4 text-sm text-slate-600">
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" aria-hidden="true" />
              <span>Connaught Place, New Delhi 110001, India</span>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="h-5 w-5 shrink-0 text-blue-600" aria-hidden="true" />
              <span>support@wanderindia.example.com</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="h-5 w-5 shrink-0 text-blue-600" aria-hidden="true" />
              <span>+91 98765 43210</span>
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
