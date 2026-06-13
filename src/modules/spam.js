/**
 * Spam protection module
 * Handles: honeypot validation, client-side rate limiting,
 * and persisting submission state to localStorage.
 */

const RATE_LIMIT_KEY  = 'ts_last_submit';
const RATE_LIMIT_MS   = 60 * 1000; // 60 seconds between submissions

/**
 * Returns true if the honeypot field contains any value (bot detected).
 * @param {HTMLInputElement} honeypotInput
 * @returns {boolean}
 */
export function isBotDetected(honeypotInput) {
  return honeypotInput.value.trim().length > 0;
}

/**
 * Returns true if the user is submitting too quickly (rate limited).
 * @returns {boolean}
 */
export function isRateLimited() {
  const last = parseInt(localStorage.getItem(RATE_LIMIT_KEY) || '0', 10);
  return Date.now() - last < RATE_LIMIT_MS;
}

/**
 * Returns how many seconds remain in the cooldown period.
 * @returns {number}
 */
export function getRateLimitSecondsLeft() {
  const last = parseInt(localStorage.getItem(RATE_LIMIT_KEY) || '0', 10);
  return Math.ceil((RATE_LIMIT_MS - (Date.now() - last)) / 1000);
}

/**
 * Records the current timestamp as the last submission time.
 */
export function recordSubmission() {
  localStorage.setItem(RATE_LIMIT_KEY, Date.now().toString());
}
