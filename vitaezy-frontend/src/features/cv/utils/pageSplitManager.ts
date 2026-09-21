/**
 * High-Precision Smart Pagination Engine for Vitaezy Word A4 Canvas.
 * Emulates Microsoft Word layout rules:
 * 1. Safe Margins: Prevents text from bleeding into top/bottom margins.
 * 2. Keep-With-Next: Section headings are never left orphaned without their first item.
 * 3. Page Gap Isolation: Text is cleanly pushed across the page break divider.
 */

export const A4_PAGE_HEIGHT = 1123; // 297mm at 96 DPI
export const A4_PAGE_WIDTH = 794;   // 210mm at 96 DPI

// Generous margins to guarantee text NEVER touches or collides with the page divider
export const A4_MARGIN_TOP = 64;     // Top margin inside each page
export const A4_MARGIN_BOTTOM = 64;  // Bottom margin inside each page
export const A4_SAFE_BOTTOM = A4_PAGE_HEIGHT - A4_MARGIN_BOTTOM; // 1059px

// Minimum height required for a section heading + its first item to stay on the same page
export const MIN_SECTION_HEAD_ROOM = 140;

export interface PageBreakLayoutResult {
  totalPages: number;
  pageBreaks: number[];
}

/**
 * Calculates and applies jump margins (spacer) to any element
 * that collides with the page break boundary or bottom margin of an A4 page,
 * cleanly pushing it to the safe content area of the next page like Microsoft Word.
 */
export const applyWordMarginPagination = (
  container: HTMLElement
): PageBreakLayoutResult => {
  if (!container) {
    return { totalPages: 1, pageBreaks: [] };
  }

  // 1. Reset all existing jump spacers first to evaluate pure natural document flow
  const allSpacers = Array.from(container.querySelectorAll<HTMLElement>('[data-jump-spacer]'));
  allSpacers.forEach((el) => {
    el.style.marginTop = '';
    delete el.dataset.jumpSpacer;
  });

  const containerRect = container.getBoundingClientRect();

  // Find all sections (supports both WordDocumentCanvas and CvPreviewRenderer)
  const sections = Array.from(
    container.querySelectorAll<HTMLElement>('.group\\/section, section.cv-auto-page-break')
  );

  sections.forEach((section) => {
    const secRect = section.getBoundingClientRect();
    const secRelativeTop = secRect.top - containerRect.top;
    const secPage = Math.floor(secRelativeTop / A4_PAGE_HEIGHT);
    const secPageBreakY = (secPage + 1) * A4_PAGE_HEIGHT;
    const spaceRemainingOnPage = secPageBreakY - secRelativeTop;

    // RULE A: "Keep With Next" (Orphan Heading Prevention)
    // If a section starts too close to the bottom of the page (not enough room for heading + first item),
    // push the ENTIRE section to the next page!
    if (spaceRemainingOnPage < MIN_SECTION_HEAD_ROOM && spaceRemainingOnPage > 0) {
      const targetTop = secPageBreakY + A4_MARGIN_TOP;
      const jumpDistance = Math.max(0, targetTop - secRelativeTop);
      if (jumpDistance > 0) {
        section.style.marginTop = `${jumpDistance}px`;
        section.dataset.jumpSpacer = `${jumpDistance}`;
        return; // Next items will shift down automatically
      }
    }

    // RULE B: Individual Items Pagination inside this section
    const items = Array.from(
      section.querySelectorAll<HTMLElement>('.group\\/item, .cv-auto-page-break:not(section):not(header)')
    );
    items.forEach((item) => {
      const itemRect = item.getBoundingClientRect();
      const itemRelativeTop = itemRect.top - containerRect.top;
      const itemHeight = itemRect.height;
      const itemRelativeBottom = itemRelativeTop + itemHeight;

      const itemPage = Math.floor(itemRelativeTop / A4_PAGE_HEIGHT);
      const pageSafeLimit = itemPage * A4_PAGE_HEIGHT + A4_SAFE_BOTTOM;
      const pageBreakY = (itemPage + 1) * A4_PAGE_HEIGHT;

      // Check if item intrudes into the bottom margin OR crosses the page break
      if (
        (itemRelativeBottom > pageSafeLimit || itemRelativeTop > pageSafeLimit) &&
        itemHeight < A4_PAGE_HEIGHT - A4_MARGIN_TOP - A4_MARGIN_BOTTOM
      ) {
        // Target: cleanly start after the top margin of the next page
        const nextPageTargetTop = pageBreakY + A4_MARGIN_TOP;
        const jumpDistance = Math.max(0, nextPageTargetTop - itemRelativeTop);

        if (jumpDistance > 0) {
          item.style.marginTop = `${jumpDistance}px`;
          item.dataset.jumpSpacer = `${jumpDistance}`;
        }
      }
    });
  });

  // 3. Compute final total pages
  const totalHeight = container.scrollHeight;
  const totalPages = Math.max(1, Math.ceil(totalHeight / A4_PAGE_HEIGHT));
  const pageBreaks: number[] = [];
  for (let i = 1; i < totalPages; i++) {
    pageBreaks.push(i * A4_PAGE_HEIGHT);
  }

  return { totalPages, pageBreaks };
};
