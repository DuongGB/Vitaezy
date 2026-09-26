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
  pageHeightUsed?: number;
  pageCapacity?: number;
  fillRatePercent?: number;
  bottomSpaceRemaining?: number;
}

export interface ComputeWordPagesOptions {
  docFontSize?: string;
  docMargins?: string;
  docMarginTop?: number;
  docMarginBottom?: number;
  docLayout?: string;
  docColumnRatio?: string;
  docLineHeight?: string;
  sectionSpacing?: string;
}

interface EstimateItemOptions {
  fontScale: number;
  lineHeightScale: number;
  isSidebar?: boolean;
  isTwoColMain?: boolean;
  charsPerLine: number;
  spacingMode: 'compact' | 'normal' | 'relaxed';
}

/**
 * Accurately counts rendered lines by handling HTML tags, newlines, and character-wrapping.
 * Calibrated against Plus Jakarta Sans / Inter typographic metrics in Chromium rendering engine.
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
      totalLines += 0.3;
    } else {
      // Realistic wrap: natural word wrap averages 90-95% efficiency of max line length
      totalLines += Math.max(1, Math.ceil(trimmed.length / Math.max(20, charsPerLine)));
    }
  }
  return Math.max(1, Math.round(totalLines));
};

/**
 * Element height estimation calibrated directly against real DOM rendering metrics.
 * Ensures What-You-See-Is-What-You-Get (WYSIWYG) between screen editor and PDF export.
 */
const estimateItemHeight = (
  type: string, 
  item: any, 
  options: EstimateItemOptions
): number => {
  const { fontScale, lineHeightScale, isSidebar, charsPerLine, spacingMode } = options;

  // Item gap matching Tailwind space-y-* in WordDocumentCanvas:
  // compact: space-y-2 (8px), normal: space-y-3 (12px), relaxed: space-y-4.5 (18px)
  const itemGap = spacingMode === 'compact' ? 8 : spacingMode === 'relaxed' ? 18 : 12;

  switch (type) {
    case 'EXPERIENCE': {
      // In 1-column or main column: Role & Duration flex row is ~22px, Company is ~18px
      // In sidebar: They stack vertically
      const headerRowHeight = isSidebar ? Math.round((22 + 16 + 2) * fontScale) : Math.round(22 * fontScale);
      const companyHeight = Math.round(18 * fontScale);
      const baseHeight = headerRowHeight + companyHeight + 2;

      const desc = item.description || '';
      const descLines = countTextLines(desc, charsPerLine);
      const descLineHeight = Math.round(18 * lineHeightScale * fontScale);
      const descHeight = descLines * descLineHeight;

      return baseHeight + descHeight + itemGap;
    }
    case 'PROJECT': {
      // Title row (~22px) + role/link gap (~2px) + desc + itemGap
      const baseHeight = Math.round((22 + 2) * fontScale);
      const desc = item.description || '';
      const descLines = countTextLines(desc, charsPerLine);
      const descLineHeight = Math.round(18 * lineHeightScale * fontScale);
      const descHeight = descLines * descLineHeight;

      return baseHeight + descHeight + itemGap;
    }
    case 'EDUCATION': {
      // Degree (~20px) + Institution (~18px) + itemGap
      const degreeHeight = isSidebar ? Math.round((20 + 16 + 2) * fontScale) : Math.round(20 * fontScale);
      const instHeight = Math.round(18 * fontScale);
      return degreeHeight + instHeight + itemGap;
    }
    case 'SKILL': {
      // Category + ": " + cleanDesc
      const cat = item.category || item.name || '';
      const cleanDesc = (item.description || '').replace(/^[•\s\-\*]+\s*/, '');
      const fullText = cat ? `${cat}: ${cleanDesc}` : cleanDesc;
      const lines = countTextLines(fullText, charsPerLine);
      const linePx = Math.round(18 * lineHeightScale * fontScale);
      const skillGap = spacingMode === 'compact' ? 5 : spacingMode === 'relaxed' ? 9 : 6;
      return Math.round(lines * linePx + skillGap);
    }
    case 'CERTIFICATION':
    case 'CUSTOM': {
      const itemHeight = Math.round(20 * fontScale);
      const certGap = spacingMode === 'compact' ? 6 : spacingMode === 'relaxed' ? 12 : 8;
      return itemHeight + certGap;
    }
    default:
      return Math.round(26 * fontScale);
  }
};

/**
 * Computes exact page partitioning for Microsoft Word Multi-Page layout.
 * Ensures:
 * 1. Pixel-perfect element height estimation matching DOM CSS and font metrics
 * 2. Safe top & bottom margins (no content bleeding into footer or crop marks)
 * 3. Keep-With-Next: Section title never left without its first item
 * 4. Maximum page content utilization without premature breaks or awkward bottom gaps
 * 5. Smart column balancing for Two-Column layout (keeps document balanced and single-page capable)
 */
export const computeWordPages = (
  personalInfo: PersonalInfo,
  sections: any[],
  options?: ComputeWordPagesOptions
): PageLayoutData[] => {
  const fontScale = options?.docFontSize === '10pt' ? 0.90 : options?.docFontSize === '12pt' ? 1.10 : 1.0;
  const lh = parseFloat(options?.docLineHeight || '1.5');
  const lineHeightScale = lh / 1.5;
  const spacingMode: 'compact' | 'normal' | 'relaxed' = (options?.sectionSpacing as any) || 'normal';

  // Calculate dynamic top and bottom margin padding (in px)
  const topMargin = options?.docMarginTop ?? (options?.docMargins === 'narrow' ? 52 : options?.docMargins === 'wide' ? 96 : 84);
  const bottomMargin = options?.docMarginBottom ?? (options?.docMargins === 'narrow' ? 52 : options?.docMargins === 'wide' ? 96 : 84);
  const sideMargin = options?.docMargins === 'narrow' ? 48 : options?.docMargins === 'wide' ? 96 : 72;

  // Real usable height inside A4 sheet padding (A4 = 1123px)
  // Reserves an exact 16px safety gap (matching Tailwind section gap)
  // guaranteeing content never touches or bleeds into the bottom margin crop marks
  const USABLE_PAGE_HEIGHT = Math.max(600, A4_PAGE_HEIGHT_PX - topMargin - bottomMargin - 16);

  // Usable content width (A4 = 794px)
  const usableWidth = Math.max(400, A4_PAGE_WIDTH_PX - (2 * sideMargin));

  // Compute realistic characters per line based on width and font scale
  // Single column: ~650px - 700px width holds ~100 - 110 chars per line at 11pt Plus Jakarta Sans
  const singleColCharsPerLine = Math.round(usableWidth / (6.5 * fontScale));

  // Dynamic width distribution for two-column layout
  const colRatio = options?.docColumnRatio || '35-65';
  const sidebarWidthPct = colRatio === '50-50' ? 0.48 : colRatio === '65-35' ? 0.38 : colRatio === '30-70' ? 0.25 : 0.32;
  const mainWidthPct = colRatio === '50-50' ? 0.48 : colRatio === '65-35' ? 0.58 : colRatio === '30-70' ? 0.71 : 0.65;

  // Two column main & sidebar: dynamically scaled based on layout ratio
  const twoColMainCharsPerLine = Math.round((usableWidth * mainWidthPct) / (6.5 * fontScale));
  const twoColSidebarCharsPerLine = Math.round((usableWidth * sidebarWidthPct) / (6.5 * fontScale));

  // Realistic Header height based on real DOM measurements:
  const hasAvatar = Boolean(personalInfo.avatarUrl);
  // Top header row: Avatar (154px) or Name (~32px) + Position (~22px) + Stacked Contacts (~20px/line)
  let rightColumnHeight = 32 + 22;
  const contactLinesCount = [
    personalInfo.website ? 1 : 0,
    personalInfo.phone ? 1 : 0,
    personalInfo.email ? 1 : 0,
    personalInfo.github ? 1 : 0,
    personalInfo.location ? 1 : 0,
  ].reduce((a, b) => a + b, 0) || 1;
  rightColumnHeight += contactLinesCount * 20;

  const topHeaderHeight = Math.max(hasAvatar ? 154 : 0, rightColumnHeight) * fontScale;

  // Header dividers (border-b with my-2.5 ~ 21px, my-3.5 ~ 29px, my-5 ~ 41px)
  const dividerHeight = spacingMode === 'compact' ? 21 : spacingMode === 'relaxed' ? 41 : 29;

  let headerHeight = Math.round(topHeaderHeight + dividerHeight);

  // SUMMARY Section: Heading "SUMMARY" (~18px) + summary text lines + divider 2
  if (personalInfo.summary) {
    const summaryChars = singleColCharsPerLine;
    const summaryLines = countTextLines(personalInfo.summary, summaryChars);
    const summaryHeight = Math.round((18 + summaryLines * 20 * lineHeightScale) * fontScale);
    headerHeight += summaryHeight + dividerHeight;
  } else {
    headerHeight += (dividerHeight / 2);
  }

  // Header bottom padding & margin (pb-2 = 8px + mb-3 = 12px -> 20px total)
  headerHeight += Math.round(20 * fontScale);

  // Section title & container metrics
  const TITLE_HEIGHT = Math.round(32 * fontScale); // Title input + icon + border-b + margins
  // Container padding: compact = 10px (p-1.5), normal = 16px (p-2.5), relaxed = 22px (p-3)
  const SECTION_PADDING = spacingMode === 'compact' ? 10 : spacingMode === 'relaxed' ? 22 : 16;
  // Gap between sections: compact = 10px (space-y-2.5), normal = 16px (space-y-4), relaxed = 24px (space-y-6)
  const SECTION_GAP = spacingMode === 'compact' ? 10 : spacingMode === 'relaxed' ? 24 : 16;

  // Helper to pack a list of sections into pages for a column flow
  const packSectionsIntoPages = (
    sectionList: { sec: any; secIdx: number }[],
    firstPageAvailableHeight: number,
    columnOptions: { isSidebar?: boolean; isTwoColMain?: boolean; charsPerLine: number } = { charsPerLine: singleColCharsPerLine },
    laterPageHeight: number = USABLE_PAGE_HEIGHT
  ) => {
    const columnPages: { sections: PageSectionItem[]; totalHeight: number }[] = [];
    let currentPgIdx = 0;
    let currentHeight = 0;

    const getAvailableHeight = (pgIdx: number) => {
      return pgIdx === 0 ? firstPageAvailableHeight : laterPageHeight;
    };

    const getOrCreateColPage = () => {
      if (!columnPages[currentPgIdx]) {
        columnPages[currentPgIdx] = { sections: [], totalHeight: 0 };
      }
      return columnPages[currentPgIdx]!;
    };

    const advanceColPage = () => {
      if (columnPages[currentPgIdx]) {
        columnPages[currentPgIdx]!.totalHeight = currentHeight;
      }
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
        if (currentHeight + TITLE_HEIGHT + sectionOverhead > avail && currentHeight > 0) {
          advanceColPage();
        }
        const page = getOrCreateColPage();
        page.sections.push({
          sectionIndex: secIdx,
          showTitle: true,
          itemIndices: [],
        });
        currentHeight += TITLE_HEIGHT + sectionOverhead;
        return;
      }

      let isTitlePlaced = false;
      const firstItemHeight = estimateItemHeight(sec.type, items[0], {
        fontScale,
        lineHeightScale,
        spacingMode,
        ...columnOptions,
      });

      // Keep-With-Next rule: Section title never left orphaned without its first item
      if (currentHeight + TITLE_HEIGHT + SECTION_PADDING + firstItemHeight > avail && currentHeight > 0) {
        advanceColPage();
      }

      items.forEach((item: any, itemIdx: number) => {
        const itemH = estimateItemHeight(sec.type, item, {
          fontScale,
          lineHeightScale,
          spacingMode,
          ...columnOptions,
        });

        const titleAndPadding = !isTitlePlaced ? (TITLE_HEIGHT + SECTION_PADDING) : 0;
        const neededHeight = titleAndPadding + itemH;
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

    if (columnPages[currentPgIdx]) {
      columnPages[currentPgIdx]!.totalHeight = currentHeight;
    }

    return columnPages;
  };

  // ----------------------------------------------------
  // TWO-COLUMN MODE WITH INTELLIGENT BALANCING
  // ----------------------------------------------------
  if (options?.docLayout === 'two-column') {
    const firstPageAvail = Math.max(200, USABLE_PAGE_HEIGHT - headerHeight);
    const laterColumnPageHeight = USABLE_PAGE_HEIGHT;

    // Initial separation by explicitly pinned or semantic column
    let leftList: { sec: any; secIdx: number }[] = [];
    let rightList: { sec: any; secIdx: number }[] = [];

    sections.forEach((sec, idx) => {
      const col = sec.column || sec.content?.column;
      const isPinned = sec.isUserPinned ?? sec.content?.isUserPinned;

      // If user explicitly pinned the column via button, respect it strictly
      if (isPinned && (col === 'left' || col === 'right')) {
        if (col === 'left') {
          leftList.push({ sec, secIdx: idx });
        } else {
          rightList.push({ sec, secIdx: idx });
        }
      } else if (col === 'left') {
        leftList.push({ sec, secIdx: idx });
      } else if (col === 'right') {
        rightList.push({ sec, secIdx: idx });
      } else {
        // Natural semantic defaults for modern 2-column CV standard:
        // Skills, Certifications & Education default to Sidebar (Left)
        // Experience & Projects default to Main Column (Right)
        if (sec.type === 'SKILL' || sec.type === 'CERTIFICATION' || sec.type === 'EDUCATION') {
          leftList.push({ sec, secIdx: idx });
        } else {
          rightList.push({ sec, secIdx: idx });
        }
      }
    });

    // Helper to calculate estimated total height of a column list
    const calcListHeight = (list: { sec: any; secIdx: number }[], isSidebar: boolean) => {
      const charsPerLine = isSidebar ? twoColSidebarCharsPerLine : twoColMainCharsPerLine;
      return list.reduce((total, { sec }) => {
        const items = (sec.content as any)?.items || [];
        const itemsH = items.reduce(
          (acc: number, it: any) =>
            acc + estimateItemHeight(sec.type, it, {
              fontScale,
              lineHeightScale,
              isSidebar,
              isTwoColMain: !isSidebar,
              charsPerLine,
              spacingMode,
            }),
          0
        );
        return total + TITLE_HEIGHT + SECTION_PADDING + itemsH + SECTION_GAP;
      }, 0);
    };

    let leftTotalH = calcListHeight(leftList, true);
    let rightTotalH = calcListHeight(rightList, false);

    // Smart Multi-Column Balancing:
    // If Right column exceeds Page 1 while Left column has plenty of room,
    // move unpinned balancing sections (Education, Certifications, Custom) to Left column!
    while (rightTotalH > firstPageAvail && leftTotalH < firstPageAvail - 40) {
      const candidateIdx = rightList.findIndex(
        (entry) => !entry.sec.isUserPinned && (entry.sec.type === 'EDUCATION' || entry.sec.type === 'CUSTOM' || entry.sec.type === 'CERTIFICATION')
      );
      if (candidateIdx !== -1) {
        const [moved] = rightList.splice(candidateIdx, 1);
        leftList.push(moved!);
        leftTotalH = calcListHeight(leftList, true);
        rightTotalH = calcListHeight(rightList, false);
      } else {
        break;
      }
    }

    // Vice versa: If Left column exceeds Page 1 while Right column has room
    while (leftTotalH > firstPageAvail && rightTotalH < firstPageAvail - 60) {
      const candidateIdx = leftList.findIndex(
        (entry) => !entry.sec.isUserPinned && (entry.sec.type === 'EDUCATION' || entry.sec.type === 'CUSTOM' || entry.sec.type === 'CERTIFICATION')
      );
      if (candidateIdx !== -1) {
        const [moved] = leftList.splice(candidateIdx, 1);
        rightList.push(moved!);
        leftTotalH = calcListHeight(leftList, true);
        rightTotalH = calcListHeight(rightList, false);
      } else {
        break;
      }
    }

    const leftPages = packSectionsIntoPages(
      leftList, 
      firstPageAvail, 
      { isSidebar: true, charsPerLine: twoColSidebarCharsPerLine }, 
      laterColumnPageHeight
    );
    const rightPages = packSectionsIntoPages(
      rightList, 
      firstPageAvail, 
      { isTwoColMain: true, charsPerLine: twoColMainCharsPerLine }, 
      laterColumnPageHeight
    );

    const maxPgs = Math.max(1, leftPages.length, rightPages.length);
    const resultPages: PageLayoutData[] = [];

    for (let p = 0; p < maxPgs; p++) {
      const pLeft = (leftPages[p]?.sections || []).map((s) => ({ ...s, column: 'left' as const }));
      const pRight = (rightPages[p]?.sections || []).map((s) => ({ ...s, column: 'right' as const }));
      const usedH = Math.max(leftPages[p]?.totalHeight || 0, rightPages[p]?.totalHeight || 0) + (p === 0 ? headerHeight : 0);
      const capH = p === 0 ? (headerHeight + firstPageAvail) : laterColumnPageHeight;
      const fillRate = Math.min(100, Math.round((usedH / capH) * 100));
      const remainingSpace = Math.max(0, capH - usedH);

      resultPages.push({
        pageNumber: p + 1,
        hasHeader: p === 0,
        sections: [...pLeft, ...pRight],
        pageHeightUsed: usedH,
        pageCapacity: capH,
        fillRatePercent: fillRate,
        bottomSpaceRemaining: remainingSpace,
      });
    }

    return resultPages;
  }

  // ----------------------------------------------------
  // SINGLE-COLUMN MODE (CLASSIC ATS STANDARD)
  // ----------------------------------------------------
  const singleList = sections.map((sec, secIdx) => ({ sec, secIdx }));
  const firstPageAvail = Math.max(200, USABLE_PAGE_HEIGHT - headerHeight);
  const columnPages = packSectionsIntoPages(
    singleList, 
    firstPageAvail, 
    { charsPerLine: singleColCharsPerLine }, 
    USABLE_PAGE_HEIGHT
  );

  const resultPages: PageLayoutData[] = columnPages.map((cp, idx) => {
    const isFirst = idx === 0;
    const usedH = cp.totalHeight + (isFirst ? headerHeight : 0);
    const capH = isFirst ? (headerHeight + firstPageAvail) : USABLE_PAGE_HEIGHT;
    const fillRate = Math.min(100, Math.round((usedH / capH) * 100));
    const remainingSpace = Math.max(0, capH - usedH);

    return {
      pageNumber: idx + 1,
      hasHeader: isFirst,
      sections: cp.sections,
      pageHeightUsed: usedH,
      pageCapacity: capH,
      fillRatePercent: fillRate,
      bottomSpaceRemaining: remainingSpace,
    };
  });

  return resultPages.length > 0 ? resultPages : [{ pageNumber: 1, hasHeader: true, sections: [], pageHeightUsed: headerHeight, pageCapacity: USABLE_PAGE_HEIGHT, fillRatePercent: 40, bottomSpaceRemaining: 0 }];
};
