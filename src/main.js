import './style.css';
import { formatPhoneNumber, sanitizeZipCode } from './modules/formatter.js';
import { isValidEmail, isValidZip, isValidDOB } from './modules/validation.js';
import { openSuccessModal, closeSuccessModal } from './modules/modal.js';
import { submitApplication, SubmitResult } from './modules/api.js';
import { isBotDetected, isRateLimited, getRateLimitSecondsLeft, recordSubmission } from './modules/spam.js';

document.addEventListener('DOMContentLoaded', () => {
  const form          = document.getElementById('application-form');
  const submitBtn     = document.getElementById('submit-button');
  const btnText       = submitBtn.querySelector('.btn-text');
  const btnLoader     = submitBtn.querySelector('.btn-loader');
  const modal         = document.getElementById('success-modal');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const honeypot      = document.getElementById('hp-website'); // hidden bot trap

  // Input references
  const firstNameInput  = document.getElementById('first-name');
  const lastNameInput   = document.getElementById('last-name');
  const addressInput    = document.getElementById('address');
  const cityInput       = document.getElementById('city');
  const stateInput      = document.getElementById('state');
  const zipInput        = document.getElementById('zip-code');
  const emailInput      = document.getElementById('email');
  const phoneInput      = document.getElementById('phone-number');
  const dobDayInput     = document.getElementById('dob-day');
  const dobMonthSelect  = document.getElementById('dob-month');
  const dobYearInput    = document.getElementById('dob-year');
  const bankInput       = document.getElementById('bank-name');

  // ── 1. Formatter listeners ───────────────────────────────
  phoneInput.addEventListener('input', (e) => {
    e.target.value = formatPhoneNumber(e.target.value);
  });
  zipInput.addEventListener('input', (e) => {
    e.target.value = sanitizeZipCode(e.target.value);
  });

  // ── 2. Clear invalid state on user interaction ───────────
  form.querySelectorAll('.form-group').forEach(group => {
    group.querySelectorAll('input, select').forEach(input => {
      input.addEventListener('input', () => group.classList.remove('invalid'));
      input.addEventListener('focus', () => group.classList.remove('invalid'));
    });
  });

  // ── 3. Helpers ───────────────────────────────────────────
  function setInvalid(el) {
    el.closest('.form-group')?.classList.add('invalid');
  }

  function validateForm() {
    let valid = true;
    [firstNameInput, lastNameInput, addressInput, cityInput, stateInput, bankInput].forEach(el => {
      if (!el.value.trim()) { setInvalid(el); valid = false; }
    });
    if (!isValidZip(zipInput.value))                              { setInvalid(zipInput);   valid = false; }
    if (!isValidEmail(emailInput.value))                          { setInvalid(emailInput); valid = false; }
    if (phoneInput.value.replace(/\D/g, '').length < 10)          { setInvalid(phoneInput); valid = false; }
    const day = parseInt(dobDayInput.value, 10);
    const month = dobMonthSelect.value;
    const year  = parseInt(dobYearInput.value, 10);
    if (!isValidDOB(day, month, year))                            { setInvalid(dobDayInput); valid = false; }
    return valid;
  }

  function setLoading(on) {
    submitBtn.disabled    = on;
    btnText.textContent   = on ? 'Submitting…' : 'Submit';
    btnLoader.classList.toggle('hidden', !on);
  }

  /** Show a temporary banner below the submit button */
  function showBanner(message, type = 'error') {
    const existing = form.querySelector('.submit-banner');
    if (existing) existing.remove();

    const el = document.createElement('p');
    el.className = 'submit-banner';
    const color = type === 'warning' ? '#b45309' : '#e74c3c';
    el.style.cssText =
      `color:${color};font-size:0.82rem;font-weight:600;text-align:center;margin-top:0.75rem;`;
    el.textContent = message;
    form.querySelector('.form-actions').after(el);
    setTimeout(() => el.remove(), 7000);
  }

  // ── 4. Submit handler ────────────────────────────────────
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Honeypot check — silent rejection for bots
    if (isBotDetected(honeypot)) {
      form.reset();
      return;
    }

    // Rate limiting check
    if (isRateLimited()) {
      const secs = getRateLimitSecondsLeft();
      showBanner(
        `Please wait ${secs} second${secs !== 1 ? 's' : ''} before submitting again.`,
        'warning'
      );
      return;
    }

    // Field validation
    if (!validateForm()) {
      const firstInvalid = form.querySelector('.form-group.invalid');
      if (firstInvalid) {
        firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstInvalid.querySelector('input, select')?.focus();
      }
      return;
    }

    setLoading(true);

    const dob = `${dobDayInput.value} ${dobMonthSelect.value} ${dobYearInput.value}`;

    const payload = {
      firstName:   firstNameInput.value.trim(),
      lastName:    lastNameInput.value.trim(),
      address:     addressInput.value.trim(),
      city:        cityInput.value.trim(),
      state:       stateInput.value.trim(),
      zipCode:     zipInput.value.trim(),
      email:       emailInput.value.trim(),
      phoneNumber: phoneInput.value.trim(),
      dob,
      bankName:    bankInput.value.trim(),
    };

    try {
      const result = await submitApplication(payload);

      if (result === SubmitResult.DUPLICATE) {
        showBanner(
          '⚠️ This email address has already been used to apply. If this is a mistake, please contact us.',
          'warning'
        );
        return;
      }

      if (result === SubmitResult.ERROR) {
        showBanner('Something went wrong. Please try again in a moment.');
        return;
      }

      // SUCCESS
      recordSubmission(); // start the rate-limit cooldown

      openSuccessModal(modal, {
        name:     `${payload.firstName} ${payload.lastName}`,
        email:    payload.email,
        phone:    payload.phoneNumber,
        location: `${payload.address}, ${payload.city}, ${payload.state} ${payload.zipCode}`,
        bank:     payload.bankName,
      });

    } catch (err) {
      console.error('Submission error:', err);
      showBanner('Network error — please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  });

  // ── 5. Close modal ────────────────────────────────────────
  closeModalBtn.addEventListener('click', () => {
    closeSuccessModal(modal, () => {
      form.reset();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
});
