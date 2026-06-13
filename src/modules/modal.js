/**
 * Modal controller module
 */

/**
 * Populates and reveals the custom modal dialog
 * @param {HTMLElement} modal 
 * @param {Object} data - Form values to map
 * @param {string} data.name 
 * @param {string} data.email 
 * @param {string} data.phone 
 * @param {string} data.location 
 * @param {string} data.bank 
 */
export function openSuccessModal(modal, data) {
  if (!modal) return;
  
  // Map elements
  const summaryName = modal.querySelector('#summary-name');
  const summaryEmail = modal.querySelector('#summary-email');
  const summaryPhone = modal.querySelector('#summary-phone');
  const summaryLocation = modal.querySelector('#summary-location');
  const summaryBank = modal.querySelector('#summary-bank');
  
  if (summaryName) summaryName.textContent = data.name;
  if (summaryEmail) summaryEmail.textContent = data.email;
  if (summaryPhone) summaryPhone.textContent = data.phone;
  if (summaryLocation) summaryLocation.textContent = data.location;
  if (summaryBank) summaryBank.textContent = data.bank;
  
  modal.classList.remove('hidden');
}

/**
 * Hides the modal dialog and executes a callback for resetting page state
 * @param {HTMLElement} modal 
 * @param {Function} onClose 
 */
export function closeSuccessModal(modal, onClose) {
  if (!modal) return;
  modal.classList.add('hidden');
  if (typeof onClose === 'function') {
    onClose();
  }
}
