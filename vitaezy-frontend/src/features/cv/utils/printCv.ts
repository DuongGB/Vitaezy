/**
 * Utility function to handle high-precision CV PDF export and printing.
 * Isolates the CV A4 document area and strips all extraneous web layout elements.
 */
export const printCvDocument = (): void => {
  // Add print mode flag class to body
  document.body.classList.add('is-printing-cv');

  const cleanUp = () => {
    document.body.classList.remove('is-printing-cv');
    window.removeEventListener('afterprint', cleanUp);
  };

  // Modern browsers fire 'afterprint' when dialog closes
  window.addEventListener('afterprint', cleanUp);

  // Trigger native print preview (Save as PDF)
  window.print();

  // Fallback cleanup if afterprint fails to fire
  setTimeout(() => {
    document.body.classList.remove('is-printing-cv');
  }, 2000);
};
