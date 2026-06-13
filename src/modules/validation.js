/**
 * Validation rules and checks
 */

/**
 * Validates email format
 * @param {string} email 
 * @returns {boolean}
 */
export function isValidEmail(email) {
  const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return re.test(String(email).toLowerCase());
}

/**
 * Validates US ZIP code formats (5 digits or ZIP+4)
 * @param {string} zip 
 * @returns {boolean}
 */
export function isValidZip(zip) {
  return /^[0-9]{5}(-[0-9]{4})?$/.test(zip);
}

/**
 * Validates Date of Birth values and ensures the user is at least 13 years old
 * @param {number} day 
 * @param {string} monthName 
 * @param {number} year 
 * @returns {boolean}
 */
export function isValidDOB(day, monthName, year) {
  if (isNaN(day) || !monthName || isNaN(year)) {
    return false;
  }

  if (day < 1 || day > 31) return false;
  if (year < 1900 || year > 2026) return false;

  const months = [
    "January", "February", "March", "April", "May", "June", 
    "July", "August", "September", "October", "November", "December"
  ];
  
  const monthIndex = months.indexOf(monthName);
  if (monthIndex === -1) return false;
  
  // Build date to verify leap years & month length correctness (e.g. Feb 30th check)
  const dateObj = new Date(year, monthIndex, day);
  if (
    dateObj.getFullYear() !== year || 
    dateObj.getMonth() !== monthIndex || 
    dateObj.getDate() !== day
  ) {
    return false;
  }

  // Ensure age is at least 13
  const cutoff = new Date();
  cutoff.setFullYear(cutoff.getFullYear() - 13);
  return dateObj <= cutoff;
}
