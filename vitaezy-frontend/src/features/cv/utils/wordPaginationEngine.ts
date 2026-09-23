import { PersonalInfo } from '../hooks/useGuestCvStore';

export const A4_PAGE_HEIGHT_PX = 1123;
export const A4_PAGE_WIDTH_PX = 794;

export interface PageSectionItem {
  sectionIndex: number;
  showTitle: boolean;
  itemIndices: number[];
}

export interface PageLayoutData {
  pageNumber: number;
  hasHeader: boolean;
  sections: PageSectionItem[];
}

export interface ComputeWordPagesOptions {
  docFontSize?: string;
  docMargins?: string;
  docMarginTop?: number;
  docMarginBottom?: number;
  docLayout?: string;
  docLineHeight?: string;
  sectionSpacing?: string;
}

interface EstimateItemOptions {
  fontScale: number;
  lineHeightScale: number;
  isSidebar?: boolean;
  isTwoColMain?: boolean;
}

/**
 * Accurately counts rendered lines by handling HTML tags, newlines, and character-wrapping.
 */
export const countTextLines = (text: string, charsPerLine: number): number => {
  if (!text) return 1;
  // Convert HTML line breaks to real newlines, then strip remaining HTML tags
  const cleanHtml = text
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<[^>]*>?/gm, '');
  const paragraphs = cleanHtml.split(/\r?\n/);
  let totalLines = 0;
  for (const p of paragraphs) {
    const trimmed = p.trim();
    if (!trimmed) {
      totalLines += 0.5;
    } else {
      totalLines += Math.max(1, Math.ceil(trimmed.length / charsPerLine));
    }
  }
  return Math.max(1, Math.round(totalLines));
};

/**
 * Estimates element height based on real DOM CSS styling, fonts, and line heights.
 */
const estimateItemHeight = (
  type: string, 
  item: any, 
  options: EstimateItemOptions
): number => {
  const { fontScale, lineHeightScale, isSidebar, isTwoColMain } = options;
  // Two-column columns are much narrower than the single-column flow, but the
  // section text still renders at the responsive sm:text-sm (14px) size. The
  // older estimates were tuned for a full-width single column and therefore
  // under-counted wrapped lines, which made packed columns overflow the bottom
  // margin and get clipped in the exported PDF.
  const smallCharsPerLine = isSidebar ? 26 : isTwoColMain ? 58 : 90;
  const bodyCharsPerLine = isSidebar ? 20 : isTwoColMain ? 50 : 85;

  switch (type) {
    case 'EXPERIENCE': {
      // Role (22px) + Company (18px) + space-y-1 (6px) + p-1 (6px) + descLines * descLinePx + itemGap (16px)
      const desc = item.description || '';
      const descLines = countTextLines(desc, smallCharsPerLine);
      const descLineHeight = Math.round(18 * lineHeightScale * fontScale);
      const descHeight = 6 + descLines * descLineHeight;
      const baseHeight = Math.round((22 + 18 + 6) * fontScale);
      const itemGap = 16;
      return baseHeight + descHeight + itemGap;
    }
    case 'PROJECT': {
      // Title (22px) + space-y-1 (4px) + p-1 (6px) + descLines * descLinePx + itemGap (12px)
      const desc = item.description || '';
      const descLines = countTextLines(desc, smallCharsPerLine);
      const descLineHeight = Math.round(18 * lineHeightScale * fontScale);
      const descHeight = 6 + descLines * descLineHeight;
      const baseHeight = Math.round((22 + 4) * fontScale);
      const itemGap = 12;
      return baseHeight + descHeight + itemGap;
    }
    case 'EDUCATION': {
      // Degree (22px) + Institution (18px) + space-y-1 (6px) + itemGap (12px)
      return Math.round((22 + 18 + 6 + 12) * fontScale);
    }
    case 'SKILL': {
      // Category + ": " + cleanDesc
      const cat = item.category || item.name || '';
      const cleanDesc = (item.description || '').replace(/^[•\s\-\*]+\s*/, '');
      const fullText = cat ? `${cat}: ${cleanDesc}` : cleanDesc;
      const lines = countTextLines(fullText, bodyCharsPerLine);
      const linePx = Math.round(20 * lineHeightScale * fontScale);
      const itemGap = 6; // space-y-1.5 on ul
      return Math.max(26, Math.round(lines * linePx + itemGap));
    }
    case 'CERTIFICATION':
    case 'CUSTOM': {
      const itemHeight = Math.round(22 * fontScale);
      const itemGap = 8; // space-y-2
      return itemHeight + itemGap;
    }
    default:
      return Math.round(34 * fontScale);
  }
};

/**
 * Computes exact page partitioning for Microsoft Word Multi-Page layout.
 * Ensures:
 * 1. Realistic element height estimation matching DOM CSS and font metrics
 * 2. Safe top & bottom margins (no content bleeding into footer or crop marks)
 * 3. Keep-With-Next: Section title never left without its first item
 * 4. Maximum page content utilization without premature breaks
 */
export const computeWordPages = (
  personalInfo: PersonalInfo,
  sections: any[],
  options?: ComputeWordPagesOptions
): PageLayoutData[] => {
  const fontScale = options?.docFontSize === '10pt' ? 0.92 : options?.docFontSize === '12pt' ? 1.1 : 1.0;
  const lh = parseFloat(options?.docLineHeight || '1.5');
  const lineHeightScale = lh / 1.5;

  // Calculate dynamic top and bottom margin padding
  const topMargin = options?.docMarginTop ?? (options?.docMargins === 'narrow' ? 52 : options?.docMargins === 'wide' ? 96 : 84);
  const bottomMargin = options?.docMarginBottom ?? (options?.docMargins === 'narrow' ? 52 : options?.docMargins === 'wide' ? 96 : 84);
  
  // Safe usable height inside A4 sheet padding.
  // 20px safety buffer guarantees content never crosses into the bottom margin or touches crop marks/footer
  const USABLE_PAGE_HEIGHT = Math.max(600, A4_PAGE_HEIGHT_PX - topMargin - bottomMargin - 20);

  // Realistic Header height (Avatar on left, Name + Position + Stacked Contacts on right):
  const hasAvatar = Boolean(personalInfo.avatarUrl);
  const avatarBoxHeight = hasAvatar ? 148 : 0; // standard portrait avatar box height

  // Right column: Name (28px) + Position (22px) + gaps (10px) + stacked contact lines
  let rightColumnHeight = 28 + 22 + 10;
  const contactLinesCount = [
    personalInfo.website ? 1 : 0,
    personalInfo.phone ? 1 : 0,
    personalInfo.email ? 1 : 0,
    personalInfo.github ? 1 : 0,
    personalInfo.location ? 1 : 0,
  ].reduce((a, b) => a + b, 0) || 1;
  rightColumnHeight += contactLinesCount * 18;

  const topHeaderHeight = Math.max(avatarBoxHeight, rightColumnHeight) * fontScale;

  // Top header height + divider 1 (14px)
  let headerHeight = Math.round(topHeaderHeight + 14);

  // SUMMARY Section: Heading "SUMMARY" (22px) + summary text lines + divider 2 (14px)
  if (personalInfo.summary) {
    const summaryLines = countTextLines(personalInfo.summary, 90);
    const summaryHeight = Math.round((22 + summaryLines * 18 * lineHeightScale) * fontScale);
    headerHeight += summaryHeight + 14;
  } else {
    headerHeight += 14;
  }

  // Margin/bottom gap below the summary section (pb-2 mb-3 ~ 20px)
  headerHeight += Math.round(20 * fontScale);

  const TITLE_HEIGHT = Math.round(36 * fontScale); // Heading input + pb-1 + mb-3
  const SECTION_PADDING = 20; // p-2.5 on section container (10px top + 10px bottom)
  const spacingMode = options?.sectionSpacing || 'normal';
  const SECTION_GAP = spacingMode === 'compact' ? 10 : spacingMode === 'relaxed' ? 24 : 16;
  const ADD_BUTTON_HEIGHT = 26; // "+ Add ..." button on the last chunk

  // Helper to pack a list of sections into pages for a single column flow
  const packSectionsIntoPages = (
    sectionList: { sec: any; secIdx: number }[],
    firstPageAvailableHeight: number,
    columnOptions: { isSidebar?: boolean; isTwoColMain?: boolean } = {},
    laterPageHeight: number = USABLE_PAGE_HEIGHT
  ) => {
    const columnPages: { sections: PageSectionItem[] }[] = [];
    let currentPgIdx = 0;
    let currentHeight = 0;

    const getAvailableHeight = (pgIdx: number) => {
      return pgIdx === 0 ? firstPageAvailableHeight : laterPageHeight;
    };

    const getOrCreateColPage = () => {
      if (!columnPages[currentPgIdx]) {
        columnPages[currentPgIdx] = { sections: [] };
      }
      return columnPages[currentPgIdx]!;
    };

    const advanceColPage = () => {
      currentPgIdx++;
      currentHeight = 0;
      getOrCreateColPage();
    };

    getOrCreateColPage();

    sectionList.forEach(({ sec, secIdx }) => {
      const items = (sec.content as any)?.items || [];
      const avail = getAvailableHeight(currentPgIdx);
      const sectionOverhead = SECTION_PADDING + SECTION_GAP;

      // Empty section
      if (items.length === 0) {
        if (currentHeight + TITLE_HEIGHT + ADD_BUTTON_HEIGHT + sectionOverhead > avail && currentHeight > 0) {
          advanceColPage();
        }
        const page = getOrCreateColPage();
        page.sections.push({
          sectionIndex: secIdx,
          showTitle: true,
          itemIndices: [],
        });
        currentHeight += TITLE_HEIGHT + ADD_BUTTON_HEIGHT + sectionOverhead;
        return;
      }

      let isTitlePlaced = false;
      const firstItemHeight = estimateItemHeight(sec.type, items[0], {
        fontScale,
        lineHeightScale,
        ...columnOptions,
      });

      // Keep-With-Next rule: Section title never left without its first item
      if (currentHeight + TITLE_HEIGHT + SECTION_PADDING + firstItemHeight > avail && currentHeight > 0) {
        advanceColPage();
      }

      items.forEach((item: any, itemIdx: number) => {
        const isLastItem = itemIdx === items.length - 1;
        const itemH = estimateItemHeight(sec.type, item, {
          fontScale,
          lineHeightScale,
          ...columnOptions,
        });
        const extraForLastItem = isLastItem ? ADD_BUTTON_HEIGHT : 0;
        const titleAndPadding = !isTitlePlaced ? (TITLE_HEIGHT + SECTION_PADDING) : 0;
        const neededHeight = titleAndPadding + itemH + extraForLastItem;
        const currentAvail = getAvailableHeight(currentPgIdx);

        if (currentHeight + neededHeight > currentAvail && currentHeight > 0) {
          advanceColPage();
        }

        const page = getOrCreateColPage();
        let pageSec = page.sections.find((s) => s.sectionIndex === secIdx);

        if (!pageSec) {
          pageSec = {
            sectionIndex: secIdx,
            showTitle: !isTitlePlaced,
            itemIndices: [],
          };
          page.sections.push(pageSec);
          if (!isTitlePlaced) {
            currentHeight += TITLE_HEIGHT + SECTION_PADDING;
            isTitlePlaced = true;
          }
        }

        pageSec.itemIndices.push(itemIdx);
        currentHeight += itemH;
      });

      currentHeight += SECTION_GAP;
    });

    return columnPages;
  };

  // ----------------------------------------------------
  // TWO-COLUMN MODE WITH INTELLIGENT PAGE 1 BALANCING
  // ----------------------------------------------------
  if (options?.docLayout === 'two-column') {
    // The rendered page-1 header is taller than the conservative estimate above
    // (real contact lines + summary wrap more), so reserve extra height so the
    // first-page columns never overflow the bottom margin. Columns also get a
    // slightly tighter usable space on the following pages.
    const headerReserve = Math.round(headerHeight * 0.15) + 10;
    const firstPageAvail = Math.max(200, USABLE_PAGE_HEIGHT - headerHeight - headerReserve);
    const laterColumnPageHeight = USABLE_PAGE_HEIGHT - 10;

    // Initial separation by assigned or semantic column
    let leftList: { sec: any; secIdx: number }[] = [];
    let rightList: { sec: any; secIdx: number }[] = [];

    sections.forEach((sec, idx) => {
      const col = sec.column || ((sec.type === 'SKILL' || sec.type === 'CERTIFICATION') ? 'left' : 'right');
      if (col === 'left') {
        leftList.push({ sec, secIdx: idx });
      } else {
        rightList.push({ sec, secIdx: idx });
      }
    });

    // Estimate total heights of both columns to check Page 1 balancing
    const calcListHeight = (list: { sec: any; secIdx: number }[], isSidebar: boolean) => {
      return list.reduce((total, { sec }) => {
        const items = (sec.content as any)?.items || [];
        const itemsH = items.reduce(
          (acc: number, it: any) =>
            acc + estimateItemHeight(sec.type, it, {
              fontScale,
              lineHeightScale,
              isSidebar,
              isTwoColMain: !isSidebar,
            }),
          0
        );
        return total + TITLE_HEIGHT + SECTION_PADDING + itemsH + SECTION_GAP;
      }, 0);
    };

    let leftTotalH = calcListHeight(leftList, true);
    let rightTotalH = calcListHeight(rightList, false);

    // If Right Column has significant room on Page 1 while Left Column is overloaded
    if (rightTotalH < firstPageAvail - 100 && leftTotalH > firstPageAvail) {
      const candidateIdx = leftList.findIndex(
        (entry) => (entry.sec.type === 'EDUCATION' || entry.sec.type === 'CUSTOM' || entry.sec.type === 'CERTIFICATION') && !entry.sec.column
      );
      if (candidateIdx !== -1) {
        const [moved] = leftList.splice(candidateIdx, 1);
        rightList.push(moved!);
      }
    } else if (leftTotalH < firstPageAvail - 100 && rightTotalH > firstPageAvail) {
      const candidateIdx = rightList.findIndex(
        (entry) => (entry.sec.type === 'EDUCATION' || entry.sec.type === 'CUSTOM' || entry.sec.type === 'CERTIFICATION') && !entry.sec.column
      );
      if (candidateIdx !== -1) {
        const [moved] = rightList.splice(candidateIdx, 1);
        leftList.push(moved!);
      }
    }

    const leftPages = packSectionsIntoPages(leftList, firstPageAvail, { isSidebar: true }, laterColumnPageHeight);
    const rightPages = packSectionsIntoPages(rightList, firstPageAvail, { isTwoColMain: true }, laterColumnPageHeight);

    const maxPgs = Math.max(1, leftPages.length, rightPages.length);
    const resultPages: PageLayoutData[] = [];

    for (let p = 0; p < maxPgs; p++) {
      const pLeft = leftPages[p]?.sections || [];
      const pRight = rightPages[p]?.sections || [];

      resultPages.push({
        pageNumber: p + 1,
        hasHeader: p === 0,
        sections: [...pLeft, ...pRight],
      });
    }

    return resultPages;
  }

  // ----------------------------------------------------
  // SINGLE-COLUMN MODE (CLASSIC ATS)
  // ----------------------------------------------------
  const singleList = sections.map((sec, secIdx) => ({ sec, secIdx }));
  const firstPageAvail = Math.max(200, USABLE_PAGE_HEIGHT - headerHeight);
  const columnPages = packSectionsIntoPages(singleList, firstPageAvail);

  const resultPages: PageLayoutData[] = columnPages.map((cp, idx) => ({
    pageNumber: idx + 1,
    hasHeader: idx === 0,
    sections: cp.sections,
  }));

  return resultPages.length > 0 ? resultPages : [{ pageNumber: 1, hasHeader: true, sections: [] }];
};
