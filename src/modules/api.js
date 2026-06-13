/**
 * API module — handles form submission to Google Sheets via Apps Script
 */

const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL;

/**
 * Submission result codes returned by this module.
 */
export const SubmitResult = {
  SUCCESS:   'success',
  DUPLICATE: 'duplicate',
  ERROR:     'error',
};

/**
 * Submits form data to Google Sheets via Apps Script.
 *
 * Flow:
 *  1. GET  — check if email already exists in the sheet (readable response)
 *  2. POST — only if email is new, write the row (no-cors, opaque response)
 *
 * @param {Object} payload
 * @returns {Promise<'success'|'duplicate'|'error'>}
 */
export async function submitApplication(payload) {
  // ── Step 1: Duplicate check (GET is readable, no CORS issue) ──────────
  const params = new URLSearchParams({
    action: 'check',
    email:  payload.email,
  });

  const checkRes  = await fetch(`${APPS_SCRIPT_URL}?${params.toString()}`);
  const checkJson = await checkRes.json();

  if (checkJson.result === 'exists') {
    return SubmitResult.DUPLICATE;
  }

  // ── Step 2: Write the row via POST (no-cors — opaque response) ────────
  await fetch(APPS_SCRIPT_URL, {
    method:  'POST',
    mode:    'no-cors',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(payload),
  });

  return SubmitResult.SUCCESS;
}
