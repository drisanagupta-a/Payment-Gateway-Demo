const RECAPTCHA_SCRIPT_ID = 'google-recaptcha-v3-script';
const RECAPTCHA_TIMEOUT_MS = 10000;

let scriptLoadPromise = null;
let loadedSiteKey = '';

function resetScriptState() {
  scriptLoadPromise = null;
  loadedSiteKey = '';
}

export function loadRecaptchaScript(siteKey) {
  if (!siteKey) {
    return Promise.reject(
      new Error('reCAPTCHA site key is not configured (VITE_RECAPTCHA_SITE_KEY).')
    );
  }

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('reCAPTCHA can only run in a browser environment.'));
  }

  if (window.grecaptcha?.ready && loadedSiteKey === siteKey) {
    return Promise.resolve(window.grecaptcha);
  }

  if (scriptLoadPromise && loadedSiteKey === siteKey) {
    return scriptLoadPromise;
  }

  loadedSiteKey = siteKey;
  scriptLoadPromise = new Promise((resolve, reject) => {
    const existingScript = document.getElementById(RECAPTCHA_SCRIPT_ID);
    const expectedSrc = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`;

    if (existingScript && existingScript.getAttribute('src') === expectedSrc && window.grecaptcha?.ready) {
      resolve(window.grecaptcha);
      return;
    }

    if (existingScript) {
      existingScript.remove();
    }

    const script = document.createElement('script');
    script.id = RECAPTCHA_SCRIPT_ID;
    script.src = expectedSrc;
    script.async = true;
    script.defer = true;

    const timer = window.setTimeout(() => {
      script.remove();
      resetScriptState();
      reject(new Error('Timed out while loading Google reCAPTCHA. Please try again.'));
    }, RECAPTCHA_TIMEOUT_MS);

    script.addEventListener('load', () => {
      window.clearTimeout(timer);
      if (window.grecaptcha) {
        resolve(window.grecaptcha);
      } else {
        script.remove();
        resetScriptState();
        reject(new Error('Google reCAPTCHA failed to initialize.'));
      }
    });

    script.addEventListener('error', () => {
      window.clearTimeout(timer);
      script.remove();
      resetScriptState();
      reject(
        new Error(
          'Unable to load Google reCAPTCHA. Check your network connection or script blocker.'
        )
      );
    });

    document.head.appendChild(script);
  });

  return scriptLoadPromise;
}

export async function executeRecaptcha(siteKey, action = 'payment_submit') {
  const grecaptcha = await loadRecaptchaScript(siteKey);

  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error('reCAPTCHA verification timed out. Please try again.'));
    }, RECAPTCHA_TIMEOUT_MS);

    grecaptcha.ready(() => {
      Promise.resolve()
        .then(() => grecaptcha.execute(siteKey, { action }))
        .then((token) => {
          window.clearTimeout(timer);
          if (!token || typeof token !== 'string') {
            reject(new Error('Failed to generate a valid reCAPTCHA verification token.'));
            return;
          }
          resolve(token);
        })
        .catch((error) => {
          window.clearTimeout(timer);
          reject(
            new Error(
              error?.message || 'reCAPTCHA verification failed. Please try again.'
            )
          );
        });
    });
  });
}
