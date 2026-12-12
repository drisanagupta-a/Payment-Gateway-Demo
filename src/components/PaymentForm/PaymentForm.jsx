import { useEffect, useId, useRef, useState } from 'react';

const INITIAL_VALUES = {
  fullName: '',
  email: '',
  phone: '',
  description: '',
};

const INITIAL_ERRORS = {
  fullName: '',
  email: '',
  phone: '',
};

const INITIAL_TOUCHED = {
  fullName: false,
  email: false,
  phone: false,
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;

function validateField(name, value) {
  const trimmed = value.trim();

  if (name === 'fullName') {
    if (!trimmed) return 'Please enter your full name.';
    if (trimmed.length < 2) return 'Full name must be at least 2 characters.';
    return '';
  }

  if (name === 'email') {
    if (!trimmed) return 'Please enter your email address.';
    if (!EMAIL_REGEX.test(trimmed)) {
      return 'Enter a valid email address (e.g., name@example.com).';
    }
    return '';
  }

  if (name === 'phone') {
    const normalized = value.replace(/[\s-]/g, '');
    if (!normalized) return 'Please enter your 10-digit phone number.';
    if (!INDIAN_PHONE_REGEX.test(normalized)) {
      return 'Enter a valid 10-digit Indian phone number starting with 6–9.';
    }
    return '';
  }

  return '';
}

function validateForm(values) {
  return {
    fullName: validateField('fullName', values.fullName),
    email: validateField('email', values.email),
    phone: validateField('phone', values.phone),
  };
}

function ErrorMessage({ id, message }) {
  if (!message) return null;

  return (
    <p
      id={id}
      className="mt-1.5 flex items-start gap-1.5 text-sm text-rose-400"
    >
      <svg
        className="mt-0.5 h-4 w-4 shrink-0"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
          clipRule="evenodd"
        />
      </svg>
      <span>{message}</span>
    </p>
  );
}

export default function PaymentForm() {
  const [formData, setFormData] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState(INITIAL_ERRORS);
  const [touched, setTouched] = useState(INITIAL_TOUCHED);
  const [successMessage, setSuccessMessage] = useState('');

  const baseId = useId();
  const headingId = `${baseId}-heading`;
  const fullNameId = `${baseId}-fullName`;
  const emailId = `${baseId}-email`;
  const phoneId = `${baseId}-phone`;
  const phoneHintId = `${baseId}-phone-hint`;
  const descriptionId = `${baseId}-description`;

  const fullNameRef = useRef(null);
  const emailRef = useRef(null);
  const phoneRef = useRef(null);

  useEffect(() => {
    if (!successMessage) return undefined;

    const timer = window.setTimeout(() => {
      setSuccessMessage('');
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [successMessage]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (successMessage) {
      setSuccessMessage('');
    }

    if (name in INITIAL_ERRORS && (touched[name] || errors[name])) {
      setErrors((prev) => ({
        ...prev,
        [name]: validateField(name, value),
      }));
    }
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;
    if (!(name in INITIAL_ERRORS)) return;

    if (!touched[name] && value.length === 0) return;

    setTouched((prev) => ({
      ...prev,
      [name]: true,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: validateField(name, value),
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const nextTouched = {
      fullName: true,
      email: true,
      phone: true,
    };
    const nextErrors = validateForm(formData);

    setTouched(nextTouched);
    setErrors(nextErrors);

    const firstInvalidField = ['fullName', 'email', 'phone'].find(
      (field) => nextErrors[field]
    );

    if (firstInvalidField) {
      setSuccessMessage('');
      const targetRef = {
        fullName: fullNameRef,
        email: emailRef,
        phone: phoneRef,
      }[firstInvalidField];
      targetRef?.current?.focus();
      return;
    }

    setSuccessMessage('Details validated! Ready for payment integration.');
  };

  const inputBaseClasses =
    'w-full min-h-12 rounded-xl border bg-zinc-900/80 px-3.5 py-2.5 text-base text-zinc-100 placeholder:text-zinc-500 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400';

  const getBorderClasses = (hasError) =>
    hasError
      ? 'border-rose-500/80 focus-visible:outline-rose-400'
      : 'border-white/12 hover:border-white/25';

  return (
    <div className="relative z-10 flex flex-col gap-6">
      <div className="flex flex-col gap-1.5 border-b border-white/10 pb-5">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/25 bg-sky-500/10 px-2.5 py-1 text-xs font-medium tracking-wide text-sky-300">
            <span className="h-1.5 w-1.5 rounded-full bg-sky-400" aria-hidden="true" />
            Checkout Demo
          </span>
          <span className="text-xs font-medium text-zinc-400">INR (₹)</span>
        </div>
        <h2
          id={headingId}
          className="mt-1 text-xl font-semibold tracking-tight text-white sm:text-2xl"
        >
          Customer Details
        </h2>
        <p className="text-sm text-zinc-400">
          Enter your details below to validate and proceed to payment.
        </p>
      </div>

      <form
        noValidate
        onSubmit={handleSubmit}
        aria-labelledby={headingId}
        className="flex flex-col gap-5"
      >
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={fullNameId}
            className="text-sm font-medium text-zinc-200"
          >
            Full Name <span className="text-rose-400" aria-hidden="true">*</span>
          </label>
          <input
            ref={fullNameRef}
            id={fullNameId}
            name="fullName"
            type="text"
            required
            autoComplete="name"
            enterKeyHint="next"
            placeholder="Aarav Sharma"
            value={formData.fullName}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={errors.fullName ? 'true' : 'false'}
            aria-describedby={errors.fullName ? `${fullNameId}-error` : undefined}
            className={`${inputBaseClasses} ${getBorderClasses(Boolean(errors.fullName))}`}
          />
          <ErrorMessage id={`${fullNameId}-error`} message={errors.fullName} />
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={emailId}
              className="text-sm font-medium text-zinc-200"
            >
              Email Address <span className="text-rose-400" aria-hidden="true">*</span>
            </label>
            <input
              ref={emailRef}
              id={emailId}
              name="email"
              type="email"
              required
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              placeholder="aarav@example.com"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={errors.email ? 'true' : 'false'}
              aria-describedby={errors.email ? `${emailId}-error` : undefined}
              className={`${inputBaseClasses} ${getBorderClasses(Boolean(errors.email))}`}
            />
            <ErrorMessage id={`${emailId}-error`} message={errors.email} />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={phoneId}
              className="text-sm font-medium text-zinc-200"
            >
              Phone Number <span className="text-rose-400" aria-hidden="true">*</span>
            </label>
            <div className="relative flex items-stretch">
              <span
                className="inline-flex min-h-12 items-center rounded-l-xl border border-r-0 border-white/12 bg-zinc-800/80 px-3 text-sm font-medium text-zinc-300 select-none"
                aria-hidden="true"
              >
                +91
              </span>
              <input
                ref={phoneRef}
                id={phoneId}
                name="phone"
                type="tel"
                inputMode="numeric"
                required
                autoComplete="tel-national"
                enterKeyHint="next"
                placeholder="9876543210"
                value={formData.phone}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={errors.phone ? 'true' : 'false'}
                aria-describedby={
                  errors.phone ? `${phoneHintId} ${phoneId}-error` : phoneHintId
                }
                className={`w-full min-h-12 rounded-r-xl border bg-zinc-900/80 px-3.5 py-2.5 text-base text-zinc-100 placeholder:text-zinc-500 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${getBorderClasses(Boolean(errors.phone))}`}
              />
            </div>
            <span id={phoneHintId} className="text-xs text-zinc-400">
              10-digit Indian mobile number
            </span>
            <ErrorMessage id={`${phoneId}-error`} message={errors.phone} />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor={descriptionId}
              className="text-sm font-medium text-zinc-200"
            >
              Payment Description
            </label>
            <span className="text-xs text-zinc-500">Optional</span>
          </div>
          <textarea
            id={descriptionId}
            name="description"
            rows={3}
            maxLength={250}
            enterKeyHint="done"
            placeholder="e.g., Invoice #1042 or Consultation fee"
            value={formData.description}
            onChange={handleChange}
            className={`${inputBaseClasses} min-h-24 resize-y border-white/12 hover:border-white/25`}
          />
        </div>

        <div role="status" aria-live="polite">
          {successMessage && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-300">
              <svg
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z"
                  clipRule="evenodd"
                />
              </svg>
              <span>{successMessage}</span>
            </div>
          )}
        </div>

        <div className="mt-1 flex flex-col gap-4 border-t border-white/10 pt-5">
          <button
            type="submit"
            className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-base font-semibold text-slate-950 shadow-lg shadow-sky-500/20 transition hover:bg-sky-400 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
          >
            <span>Pay Now</span>
            <svg
              className="h-4 w-4"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z"
                clipRule="evenodd"
              />
            </svg>
          </button>

          <div className="flex items-center justify-center gap-2 rounded-lg border border-white/8 bg-white/[0.03] px-3 py-2 text-xs text-zinc-400">
            <svg
              className="h-3.5 w-3.5 shrink-0 text-sky-400"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z"
                clipRule="evenodd"
              />
            </svg>
            <span>Powered by Razorpay</span>
          </div>
        </div>
      </form>
    </div>
  );
}
