/**
 * Formatter utilities for input fields
 */

/**
 * Formats a raw digit string into the (XXX) XXX-XXXX phone format
 * @param {string} rawValue 
 * @returns {string} Formatted phone string
 */
export function formatPhoneNumber(rawValue) {
  let input = rawValue.replace(/\D/g, ''); // Keep digits only
  if (input.length > 10) {
    input = input.substring(0, 10);
  }
  
  let formatted = '';
  if (input.length > 0) {
    formatted += '(' + input.substring(0, 3);
  }
  if (input.length >= 4) {
    formatted += ') ' + input.substring(3, 6);
  }
  if (input.length >= 7) {
    formatted += '-' + input.substring(6, 10);
  }
  return formatted;
}

/**
 * Restricts the input string to numbers and hyphen for ZIP code
 * @param {string} rawValue 
 * @returns {string} Sanitized ZIP code
 */
export function sanitizeZipCode(rawValue) {
  return rawValue.replace(/[^0-9-]/g, '').substring(0, 10);
}
