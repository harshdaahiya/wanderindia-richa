import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, LogIn, UserPlus } from 'lucide-react';
import {
  getFriendlyAuthErrorMessage,
  isFirebaseConfigured,
  loginUserAccount,
  registerUserAccount,
} from '../firebase/config';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates Login or Sign Up form fields based on the active authentication mode.
 *
 * @param {{ fullName: string, email: string, password: string }} formValues - Current form values.
 * @param {boolean} isSignUpMode - Whether the form is creating a new account.
 * @returns {Record<string, string>} Field-to-error-message map.
 */
function validateAuthFields(formValues, isSignUpMode) {
  const validationErrors = {};

  if (isSignUpMode && formValues.fullName.trim().length < 2) {
    validationErrors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  if (!EMAIL_PATTERN.test(formValues.email.trim())) {
    validationErrors.email = 'Enter an email address in the format you@example.com.';
  }

  if (formValues.password.length < 6) {
    validationErrors.password = 'Password must be at least 6 characters long.';
  }

  return validationErrors;
}

/**
 * Combined Login and Sign Up page using Firebase Email/Password authentication.
 * Redirects users back to their intended booking or protected route once signed in.
 *
 * @param {{ currentUser: import('firebase/auth').User | null }} props - Component props.
 * @returns {import('react').JSX.Element} Rendered Login/Sign Up page.
 */
export default function Login({ currentUser }) {
  const location = useLocation();
  const navigate = useNavigate();

  const redirectTarget = location.state?.from || '/explore';
  const wasRedirectedForBooking = location.state?.reason === 'booking-auth-required';

  const [isSignUpMode, setIsSignUpMode] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [formValues, setFormValues] = useState({
    fullName: '',
    email: '',
    password: '',
  });
  const [touchedFields, setTouchedFields] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authErrorMessage, setAuthErrorMessage] = useState('');

  const fullNameInputRef = useRef(null);
  const emailInputRef = useRef(null);
  const passwordInputRef = useRef(null);

  useEffect(() => {
    if (currentUser) {
      navigate(redirectTarget, { replace: true });
    }
  }, [currentUser, navigate, redirectTarget]);

  const handleModeSwitch = (nextSignUpMode) => {
    setIsSignUpMode(nextSignUpMode);
    setTouchedFields({});
    setFieldErrors({});
    setAuthErrorMessage('');
  };

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    const updatedValues = { ...formValues, [name]: value };
    setFormValues(updatedValues);

    if (fieldErrors[name]) {
      const nextErrors = validateAuthFields(updatedValues, isSignUpMode);
      setFieldErrors((previousErrors) => ({
        ...previousErrors,
        [name]: nextErrors[name] || '',
      }));
    }
  };

  const handleFieldBlur = (event) => {
    const { name } = event.target;
    setTouchedFields((previousTouched) => ({ ...previousTouched, [name]: true }));
    const nextErrors = validateAuthFields(formValues, isSignUpMode);
    setFieldErrors((previousErrors) => ({
      ...previousErrors,
      [name]: nextErrors[name] || '',
    }));
  };

  const focusFirstInvalidControl = (errorsMap) => {
    const fieldOrder = [
      ...(isSignUpMode ? [['fullName', fullNameInputRef]] : []),
      ['email', emailInputRef],
      ['password', passwordInputRef],
    ];

    for (const [fieldKey, fieldReference] of fieldOrder) {
      if (errorsMap[fieldKey] && fieldReference.current) {
        fieldReference.current.focus();
        break;
      }
    }
  };

  const handleAuthSubmit = async (event) => {
    event.preventDefault();
    setAuthErrorMessage('');

    const validationErrors = validateAuthFields(formValues, isSignUpMode);
    setTouchedFields({
      fullName: isSignUpMode,
      email: true,
      password: true,
    });
    setFieldErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      focusFirstInvalidControl(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      if (isSignUpMode) {
        await registerUserAccount({
          fullName: formValues.fullName,
          email: formValues.email,
          password: formValues.password,
        });
      } else {
        await loginUserAccount({
          email: formValues.email,
          password: formValues.password,
        });
      }
      navigate(redirectTarget, { replace: true });
    } catch (error) {
      setAuthErrorMessage(getFriendlyAuthErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-sky-100 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-100 text-blue-700">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {isSignUpMode ? 'Create Account' : 'Sign In'}
            </h1>
            <p className="text-sm text-slate-600">
              {isSignUpMode
                ? 'Sign up to reserve trips and manage your bookings.'
                : 'Welcome back. Sign in to continue booking your trip.'}
            </p>
          </div>
        </div>

        {wasRedirectedForBooking && (
          <div
            role="status"
            className="mt-5 rounded-xl border border-sky-200 bg-sky-50/80 p-3.5 text-sm text-blue-900"
          >
            Please sign in or create an account first to complete your trip booking.
          </div>
        )}

        {!isFirebaseConfigured && (
          <div
            role="status"
            className="mt-5 rounded-xl border border-sky-200 bg-sky-50/80 p-3.5 text-sm text-slate-800"
          >
            Configure your Firebase keys in <code className="font-mono">.env</code> and enable
            Email/Password sign-in in Firebase Console.
          </div>
        )}

        {/* Mode toggle tabs */}
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="mt-6 grid grid-cols-2 gap-1.5 rounded-xl border border-sky-100 bg-sky-50/70 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isSignUpMode}
            onClick={() => handleModeSwitch(false)}
            className={`min-h-11 rounded-lg px-3 text-sm font-semibold transition-all duration-200 ${
              !isSignUpMode
                ? 'bg-white text-blue-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isSignUpMode}
            onClick={() => handleModeSwitch(true)}
            className={`min-h-11 rounded-lg px-3 text-sm font-semibold transition-all duration-200 ${
              isSignUpMode
                ? 'bg-white text-blue-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Create Account
          </button>
        </div>

        {authErrorMessage && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-900"
          >
            {authErrorMessage}
          </div>
        )}

        <form onSubmit={handleAuthSubmit} noValidate className="mt-6 space-y-5">
          {isSignUpMode && (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="auth-fullName" className="text-sm font-semibold text-slate-800">
                Full Name <span aria-hidden="true" className="text-red-500">*</span>
              </label>
              <input
                ref={fullNameInputRef}
                id="auth-fullName"
                name="fullName"
                type="text"
                autoComplete="name"
                required
                value={formValues.fullName}
                onChange={handleFieldChange}
                onBlur={handleFieldBlur}
                placeholder="e.g., Aarav Sharma"
                aria-invalid={Boolean(touchedFields.fullName && fieldErrors.fullName)}
                aria-describedby={
                  touchedFields.fullName && fieldErrors.fullName
                    ? 'auth-fullName-error'
                    : undefined
                }
                className={`field-control min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-slate-900 transition-colors duration-200 ${
                  touchedFields.fullName && fieldErrors.fullName ? 'field-invalid' : ''
                }`}
              />
              {touchedFields.fullName && fieldErrors.fullName && (
                <p id="auth-fullName-error" className="text-sm text-red-600">
                  Error: {fieldErrors.fullName}
                </p>
              )}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="auth-email" className="text-sm font-semibold text-slate-800">
              Email Address <span aria-hidden="true" className="text-red-500">*</span>
            </label>
            <input
              ref={emailInputRef}
              id="auth-email"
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
                touchedFields.email && fieldErrors.email ? 'auth-email-error' : undefined
              }
              className={`field-control min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-slate-900 transition-colors duration-200 ${
                touchedFields.email && fieldErrors.email ? 'field-invalid' : ''
              }`}
            />
            {touchedFields.email && fieldErrors.email && (
              <p id="auth-email-error" className="text-sm text-red-600">
                Error: {fieldErrors.email}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="auth-password" className="text-sm font-semibold text-slate-800">
              Password <span aria-hidden="true" className="text-red-500">*</span>
            </label>
            {isSignUpMode && (
              <span id="auth-password-hint" className="text-xs text-slate-500">
                Must be at least 6 characters.
              </span>
            )}
            <div className="relative flex items-center">
              <input
                ref={passwordInputRef}
                id="auth-password"
                name="password"
                type={isPasswordVisible ? 'text' : 'password'}
                autoComplete={isSignUpMode ? 'new-password' : 'current-password'}
                minLength={6}
                required
                value={formValues.password}
                onChange={handleFieldChange}
                onBlur={handleFieldBlur}
                placeholder="Enter your password"
                aria-invalid={Boolean(touchedFields.password && fieldErrors.password)}
                aria-describedby={
                  [
                    isSignUpMode ? 'auth-password-hint' : '',
                    touchedFields.password && fieldErrors.password ? 'auth-password-error' : '',
                  ]
                    .filter(Boolean)
                    .join(' ') || undefined
                }
                className={`field-control min-h-12 w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-12 pl-4 text-slate-900 transition-colors duration-200 ${
                  touchedFields.password && fieldErrors.password ? 'field-invalid' : ''
                }`}
              />
              <button
                type="button"
                aria-pressed={isPasswordVisible}
                aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
                onClick={() => setIsPasswordVisible((previousVisible) => !previousVisible)}
                className="absolute right-2 inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors duration-150 hover:bg-sky-50 hover:text-blue-700"
              >
                {isPasswordVisible ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {touchedFields.password && fieldErrors.password && (
              <p id="auth-password-error" className="text-sm text-red-600">
                Error: {fieldErrors.password}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-xs transition-colors duration-200 hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSignUpMode ? (
              <UserPlus className="h-4 w-4" aria-hidden="true" />
            ) : (
              <LogIn className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {isSubmitting
                ? isSignUpMode
                  ? 'Creating Account...'
                  : 'Signing In...'
                : isSignUpMode
                  ? 'Create Account'
                  : 'Sign In'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
