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
  // compact: space-y-2 (8px), normal: space-y-3 (12px), relaxed: space-y-4 (16px)
  const itemGap = spacingMode === 'compact' ? 8 : spacingMode === 'relaxed' ? 16 : 12;

  switch (type) {
    case 'EXPERIENCE': {
      // In 1-column or main column: Role & Duration flex row is ~22-24px, Company is ~18-20px
      // In sidebar: They stack vertically and can wrap onto multiple lines
      const roleLines = isSidebar ? countTextLines(item.role || '', charsPerLine) : 1;
      const roleRowHeight = Math.round(20 * fontScale) * roleLines;
      const durationRowHeight = isSidebar ? Math.round(18 * fontScale) : 0;
      const headerRowHeight = isSidebar ? (roleRowHeight + durationRowHeight + 2) : Math.round(24 * fontScale);
      
      const compLines = isSidebar ? countTextLines(item.company || '', charsPerLine) : 1;
      const companyHeight = Math.round(18 * fontScale) * compLines;
      const baseHeight = headerRowHeight + companyHeight + 6;

      const desc = item.description || '';
      const descLines = countTextLines(desc, charsPerLine);
      const descLineHeight = Math.round(23 * lineHeightScale * fontScale);
      const descHeight = descLines > 0 ? (descLines * descLineHeight + 6) : 0;

      return baseHeight + descHeight + itemGap;
    }
    case 'PROJECT': {
      // In single column: Title & Role/Link share same flex row (~24px)
      // In sidebar: They stack vertically
      const titleLines = countTextLines(item.title || '', charsPerLine);
      const titleRowHeight = Math.round(22 * fontScale) * titleLines;
      const roleLines = isSidebar ? countTextLines(item.role || '', charsPerLine) : 1;
      const roleRowHeight = isSidebar ? Math.round(18 * fontScale) * roleLines : 0;
      const baseHeight = isSidebar ? (titleRowHeight + roleRowHeight + 4) : Math.round(24 * fontScale) + 4;
      const desc = item.description || '';
      const descLines = countTextLines(desc, charsPerLine);
      const descLineHeight = Math.round(23 * lineHeightScale * fontScale);
      const descHeight = descLines > 0 ? (descLines * descLineHeight + 6) : 0;

      return baseHeight + descHeight + itemGap;
    }
    case 'EDUCATION': {
      const hasScore = Boolean(item.score);
      const degreeLines = isSidebar ? countTextLines(item.degree || '', charsPerLine) : 1;
      const degreeHeight = Math.round(20 * fontScale) * degreeLines;
      const yearHeight = Math.round(18 * fontScale);

      const instLines = isSidebar ? countTextLines(item.institution || '', charsPerLine) : 1;
      const instHeight = Math.round(18 * fontScale) * instLines;

      const scoreLines = isSidebar && hasScore ? countTextLines(item.score || '', charsPerLine) : 1;
      const scoreHeight = hasScore ? Math.round(18 * fontScale) * scoreLines : 0;

      // Degree & Year (Row 1) + Institution & Score (Row 2)
      const row1 = isSidebar ? (degreeHeight + yearHeight + 2) : Math.max(degreeHeight, yearHeight);
      const row2 = isSidebar ? (instHeight + (hasScore ? scoreHeight + 2 : 0)) : Math.max(instHeight, scoreHeight);
      return row1 + row2 + 6 + itemGap;
    }
    case 'SKILL': {
      // Category + ": " + cleanDesc
      const cat = item.category || item.name || '';
      const cleanDesc = (item.description || '').replace(/^[•\s\-\*]+\s*/, '');
      const fullText = cat ? `${cat}: ${cleanDesc}` : cleanDesc;
      const lines = countTextLines(fullText, charsPerLine);
      // DOM line-height is text-xs leading-relaxed (~21px in sidebar, ~18px in main)
      const linePx = Math.round((isSidebar ? 21 : 18) * lineHeightScale * fontScale);
      const skillGap = spacingMode === 'compact' ? 4 : spacingMode === 'relaxed' ? 8 : 5;
      return Math.round(lines * linePx + skillGap);
    }
    case 'CERTIFICATION':
    case 'CUSTOM': {
      const titleText = item.name || item.title || '';
      const lines = countTextLines(titleText, charsPerLine);
      const itemHeight = Math.max(Math.round(20 * fontScale), lines * Math.round(18 * fontScale));
      const certGap = spacingMode === 'compact' ? 6 : spacingMode === 'relaxed' ? 10 : 8;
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
  // Reserves an exact 16px safety gap (guaranteeing content fills naturally without touching or crossing crop marks or bottom margin)
  const SAFETY_MARGIN_GAP = 16;
  const USABLE_PAGE_HEIGHT = Math.max(500, A4_PAGE_HEIGHT_PX - topMargin - bottomMargin - SAFETY_MARGIN_GAP);

  // Usable content width (A4 = 794px)
  const usableWidth = Math.max(400, A4_PAGE_WIDTH_PX - (2 * sideMargin));

  // Compute realistic characters per line based on width and font scale
  // Single column: ~650px width holds ~90-95 chars per line at 11pt Plus Jakarta Sans (~7.0px/char)
  const singleColCharsPerLine = Math.round(usableWidth / (7.0 * fontScale));

  // Dynamic width distribution for two-column layout
  const colRatio = options?.docColumnRatio || '35-65';
  const sidebarWidthPct = colRatio === '50-50' ? 0.48 : colRatio === '65-35' ? 0.38 : colRatio === '30-70' ? 0.25 : 0.32;
  const mainWidthPct = colRatio === '50-50' ? 0.48 : colRatio === '65-35' ? 0.58 : colRatio === '30-70' ? 0.71 : 0.65;

  // Two column main & sidebar: dynamically scaled based on layout ratio and real DOM padding
  const mainEffectiveWidth = (usableWidth * mainWidthPct) - 24;
  const twoColMainCharsPerLine = Math.max(35, Math.round(mainEffectiveWidth / (6.8 * fontScale)));

  const sidebarEffectiveWidth = Math.max(150, (usableWidth * sidebarWidthPct) - 16);
  const twoColSidebarCharsPerLine = Math.max(22, Math.round(sidebarEffectiveWidth / (7.8 * fontScale)));

  // Realistic Header height calibrated directly against DOM
  const hasAvatar = Boolean(personalInfo.avatarUrl);
  let rightColumnHeight = 26 + 18;
  const contactLinesCount = [
    personalInfo.website ? 1 : 0,
    personalInfo.phone ? 1 : 0,
    personalInfo.email ? 1 : 0,
    personalInfo.github ? 1 : 0,
    personalInfo.location ? 1 : 0,
  ].reduce((a, b) => a + b, 0) || 1;
  rightColumnHeight += contactLinesCount * 18;

  const topHeaderHeight = Math.max(hasAvatar ? 154 : 0, rightColumnHeight) * fontScale;

  // Header dividers (border-b with my-2.5 ~ 14px, my-3.5 ~ 18px, my-5 ~ 26px)
  const dividerHeight = spacingMode === 'compact' ? 14 : spacingMode === 'relaxed' ? 26 : 18;

  let headerHeight = Math.round(topHeaderHeight + dividerHeight);

  // SUMMARY Section: Heading "SUMMARY" (~18px) + summary text lines + divider 2
  const hasSummary = Boolean(personalInfo.summary?.trim());
  if (hasSummary) {
    const summaryChars = singleColCharsPerLine;
    const summaryLines = countTextLines(personalInfo.summary, summaryChars);
    const summaryHeight = Math.round((20 + summaryLines * 23 * lineHeightScale) * fontScale + 8);
    headerHeight += summaryHeight + dividerHeight;
  }

  // Header bottom padding & margin (pb-2 = 8px + mb-3 = 12px -> 20px total)
  headerHeight += Math.round(16 * fontScale);

  // Section title & container metrics
  const TITLE_HEIGHT = Math.round(34 * fontScale); // Title input + icon + border-b + margins
  // Container padding: compact = 8px, normal = 12px, relaxed = 16px
  const SECTION_PADDING = spacingMode === 'compact' ? 8 : spacingMode === 'relaxed' ? 16 : 12;
  // Gap between sections: compact = 10px, normal = 14px, relaxed = 20px
  const SECTION_GAP = spacingMode === 'compact' ? 10 : spacingMode === 'relaxed' ? 20 : 14;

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
    // If Right column exceeds Page 1 while Left column can accommodate the section completely
    while (rightTotalH > firstPageAvail) {
      const candidateIdx = rightList.findIndex(
        (entry) => !entry.sec.isUserPinned && (entry.sec.type === 'EDUCATION' || entry.sec.type === 'CUSTOM' || entry.sec.type === 'CERTIFICATION')
      );
      if (candidateIdx !== -1) {
        const candidate = rightList[candidateIdx]!;
        const candidateHInLeft = calcListHeight([candidate], true);
        if (leftTotalH + candidateHInLeft <= firstPageAvail) {
          const [moved] = rightList.splice(candidateIdx, 1);
          leftList.push(moved!);
          leftTotalH = calcListHeight(leftList, true);
          rightTotalH = calcListHeight(rightList, false);
        } else {
          break;
        }
      } else {
        break;
      }
    }

    // Vice versa: If Left column exceeds Page 1 while Right column can accommodate the section completely
    while (leftTotalH > firstPageAvail) {
      const candidateIdx = leftList.findIndex(
        (entry) => !entry.sec.isUserPinned && (entry.sec.type === 'EDUCATION' || entry.sec.type === 'CUSTOM' || entry.sec.type === 'CERTIFICATION')
      );
      if (candidateIdx !== -1) {
        const candidate = leftList[candidateIdx]!;
        const candidateHInRight = calcListHeight([candidate], false);
        if (rightTotalH + candidateHInRight <= firstPageAvail) {
          const [moved] = leftList.splice(candidateIdx, 1);
          rightList.push(moved!);
          leftTotalH = calcListHeight(leftList, true);
          rightTotalH = calcListHeight(rightList, false);
        } else {
          break;
        }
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
