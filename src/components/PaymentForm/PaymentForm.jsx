import { useEffect, useId, useRef, useState } from 'react';
import { executeRecaptcha, loadRecaptchaScript } from '../../utils/recaptcha';

const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY?.trim() || '';
const RECAPTCHA_ACTION = 'payment_submit';

const INITIAL_VALUES = {
  fullName: '',
  email: '',
  phone: '',
  amount: '',
};

const INITIAL_ERRORS = {
  fullName: '',
  email: '',
  phone: '',
  amount: '',
};

const INITIAL_TOUCHED = {
  fullName: false,
  email: false,
  phone: false,
  amount: false,
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;
const NUMERIC_INPUT_REGEX = /^-?(?:\d+\.?\d*|\.\d+)$/;
const VALID_AMOUNT_REGEX = /^\d+(?:\.\d{1,2})?$/;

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
      return 'Enter a valid 10-digit Indian mobile number starting with 6–9.';
    }
    return '';
  }

  if (name === 'amount') {
    if (!trimmed) return 'Please enter a payment amount.';
    const numericAmount = Number(trimmed);
    if (!NUMERIC_INPUT_REGEX.test(trimmed) || !Number.isFinite(numericAmount)) {
      return 'Enter a valid payment amount (e.g., 100 or 99.50).';
    }
    if (numericAmount <= 0) {
      return 'Payment amount must be greater than zero (minimum ₹1.00).';
    }
    if (numericAmount < 1) {
      return 'Minimum payment amount is ₹1.00.';
    }
    if (!VALID_AMOUNT_REGEX.test(trimmed)) {
      return 'Enter an amount with up to two decimal places (e.g., 499.99).';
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
    amount: validateField('amount', values.amount),
  };
}

function formatDisplayAmount(rawAmount) {
  if (validateField('amount', rawAmount)) {
    return '—';
  }
  const numericAmount = Number(rawAmount.trim());
  return `₹${numericAmount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function ErrorMessage({ id, message }) {
  if (!message) return null;

  return (
    <p
      id={id}
      className="mt-1 flex items-start gap-1.5 text-sm text-rose-400"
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [submitError, setSubmitError] = useState('');

  const baseId = useId();
  const headingId = `${baseId}-heading`;
  const fullNameId = `${baseId}-fullName`;
  const emailId = `${baseId}-email`;
  const phoneId = `${baseId}-phone`;
  const phoneHintId = `${baseId}-phone-hint`;
  const amountId = `${baseId}-amount`;
  const amountHintId = `${baseId}-amount-hint`;

  const fullNameRef = useRef(null);
  const emailRef = useRef(null);
  const phoneRef = useRef(null);
  const amountRef = useRef(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!RECAPTCHA_SITE_KEY) return;
    loadRecaptchaScript(RECAPTCHA_SITE_KEY).catch(() => {
      // Errors during background preload are surfaced when the user submits.
    });
  }, []);

  useEffect(() => {
    if (!successMessage) return undefined;

    const timer = window.setTimeout(() => {
      setSuccessMessage('');
    }, 6000);

    return () => window.clearTimeout(timer);
  }, [successMessage]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (successMessage) setSuccessMessage('');
    if (submitError) setSubmitError('');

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

  const handleReset = () => {
    if (isSubmitting) return;
    setFormData(INITIAL_VALUES);
    setErrors(INITIAL_ERRORS);
    setTouched(INITIAL_TOUCHED);
    setSuccessMessage('');
    setSubmitError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const nextTouched = {
      fullName: true,
      email: true,
      phone: true,
      amount: true,
    };
    const nextErrors = validateForm(formData);

    setTouched(nextTouched);
    setErrors(nextErrors);
    setSuccessMessage('');
    setSubmitError('');

    const firstInvalidField = ['fullName', 'email', 'phone', 'amount'].find(
      (field) => nextErrors[field]
    );

    if (firstInvalidField) {
      const targetRef = {
        fullName: fullNameRef,
        email: emailRef,
        phone: phoneRef,
        amount: amountRef,
      }[firstInvalidField];
      targetRef?.current?.focus();
      return;
    }

    setIsSubmitting(true);

    try {
      const recaptchaToken = await executeRecaptcha(
        RECAPTCHA_SITE_KEY,
        RECAPTCHA_ACTION
      );

      if (!isMountedRef.current) return;

      const _demoSubmissionPayload = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.replace(/[\s-]/g, ''),
        amount: Number(formData.amount.trim()),
        recaptchaToken,
        recaptchaAction: RECAPTCHA_ACTION,
      };
      void _demoSubmissionPayload;

      setSuccessMessage(
        'Details validated and reCAPTCHA verification completed. Ready for backend payment integration (demo only — no payment was charged).'
      );
    } catch (error) {
      if (!isMountedRef.current) return;
      setSubmitError(
        error?.message ||
          'Security verification failed. Please try submitting again.'
      );
    } finally {
      if (isMountedRef.current) {
        setIsSubmitting(false);
      }
    }
  };

  const inputBaseClasses =
    'w-full min-h-12 rounded-lg border bg-[#22221F] px-3.5 py-2.5 text-base text-[#F4F0E8] placeholder:text-[#AAA69F]/55 transition-colors focus:border-[#D97745] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D97745] disabled:cursor-not-allowed disabled:opacity-60';

  const getBorderClasses = (hasError) =>
    hasError
      ? 'border-rose-400/80 focus:border-rose-400 focus-visible:outline-rose-400'
      : 'border-[#41413B] hover:border-[#5A5A52]';

  return (
    <div className="relative z-10 flex flex-col gap-6">
      <div className="border-b border-[#41413B] pb-4">
        <h2
          id={headingId}
          className="text-xl font-semibold tracking-tight text-[#F4F0E8] sm:text-2xl"
        >
          Customer Details
        </h2>
        <p className="mt-1 text-sm text-[#AAA69F]">
          Enter your details to proceed to checkout.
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
            className="text-sm font-medium text-[#F4F0E8]"
          >
            Full Name <span className="text-[#D97745]" aria-hidden="true">*</span>
          </label>
          <input
            ref={fullNameRef}
            id={fullNameId}
            name="fullName"
            type="text"
            required
            disabled={isSubmitting}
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

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={emailId}
            className="text-sm font-medium text-[#F4F0E8]"
          >
            Email Address <span className="text-[#D97745]" aria-hidden="true">*</span>
          </label>
          <input
            ref={emailRef}
            id={emailId}
            name="email"
            type="email"
            required
            disabled={isSubmitting}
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
            className="text-sm font-medium text-[#F4F0E8]"
          >
            Phone Number <span className="text-[#D97745]" aria-hidden="true">*</span>
          </label>
          <div className="flex items-stretch">
            <span
              className="inline-flex min-h-12 items-center rounded-l-lg border border-r-0 border-[#41413B] bg-[#20201E] px-3.5 text-sm font-medium text-[#AAA69F] select-none"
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
              disabled={isSubmitting}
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
              className={`w-full min-h-12 rounded-r-lg border bg-[#22221F] px-3.5 py-2.5 text-base text-[#F4F0E8] placeholder:text-[#AAA69F]/55 transition-colors focus:border-[#D97745] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D97745] disabled:cursor-not-allowed disabled:opacity-60 ${getBorderClasses(Boolean(errors.phone))}`}
            />
          </div>
          <span id={phoneHintId} className="text-xs text-[#AAA69F]">
            10-digit Indian mobile number
          </span>
          <ErrorMessage id={`${phoneId}-error`} message={errors.phone} />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={amountId}
            className="text-sm font-medium text-[#F4F0E8]"
          >
            Amount <span className="text-[#D97745]" aria-hidden="true">*</span>
          </label>
          <div className="flex items-stretch">
            <span
              className="inline-flex min-h-12 items-center rounded-l-lg border border-r-0 border-[#41413B] bg-[#20201E] px-3.5 text-sm font-medium text-[#AAA69F] select-none"
              aria-hidden="true"
            >
              ₹
            </span>
            <input
              ref={amountRef}
              id={amountId}
              name="amount"
              type="text"
              inputMode="decimal"
              required
              disabled={isSubmitting}
              autoComplete="off"
              enterKeyHint="done"
              placeholder="1.00"
              value={formData.amount}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={errors.amount ? 'true' : 'false'}
              aria-describedby={
                errors.amount ? `${amountHintId} ${amountId}-error` : amountHintId
              }
              className={`w-full min-h-12 rounded-r-lg border bg-[#22221F] px-3.5 py-2.5 text-base tabular-nums text-[#F4F0E8] placeholder:text-[#AAA69F]/55 transition-colors focus:border-[#D97745] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D97745] disabled:cursor-not-allowed disabled:opacity-60 ${getBorderClasses(Boolean(errors.amount))}`}
            />
          </div>
          <span id={amountHintId} className="text-xs text-[#AAA69F]">
            Minimum ₹1.00, up to 2 decimal places
          </span>
          <ErrorMessage id={`${amountId}-error`} message={errors.amount} />
        </div>

        <div role="alert" aria-live="assertive">
          {submitError && (
            <div className="flex items-start gap-2.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-300">
              <svg
                className="mt-0.5 h-5 w-5 shrink-0 text-rose-400"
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
              <span>{submitError}</span>
            </div>
          )}
        </div>

        <div role="status" aria-live="polite">
          {successMessage && (
            <div className="flex items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-300">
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

        <div className="mt-1 flex flex-col gap-4 border-t border-[#41413B] pt-5">
          <div className="flex flex-col gap-2.5 rounded-lg border border-[#41413B] bg-[#22221F] px-4 py-3.5 text-sm">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#AAA69F]">Payment Amount</span>
              <span className="font-semibold tabular-nums text-[#F4F0E8]">
                {formatDisplayAmount(formData.amount)}
              </span>
            </div>
            <div className="h-px bg-[#41413B]/60" aria-hidden="true" />
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#AAA69F]">Payment Method</span>
              <span className="font-medium text-[#F4F0E8]">Razorpay</span>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleReset}
              disabled={isSubmitting}
              className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-lg border border-[#41413B] bg-[#22221F] px-5 py-3 text-base font-medium text-[#F4F0E8] transition-colors hover:border-[#5A5A52] hover:bg-[#2E2E29] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97745] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              Reset
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className="inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#D97745] px-5 py-3 text-base font-semibold text-[#20201E] shadow-sm transition-colors hover:bg-[#C56638] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97745] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <svg
                    className="h-4 w-4 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="3"
                    />
                    <path
                      className="opacity-85"
                      fill="currentColor"
                      d="M4 12a8 8 0 0 1 8-8v3a5 5 0 0 0-5 5H4Z"
                    />
                  </svg>
                  <span>Verifying...</span>
                </>
              ) : (
                <>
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
                </>
              )}
            </button>
          </div>

          <p className="flex items-center justify-center gap-1.5 text-xs text-[#AAA69F]">
            <svg
              className="h-3.5 w-3.5 shrink-0 text-[#D97745]"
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
          </p>
        </div>
      </form>
    </div>
  );
}
