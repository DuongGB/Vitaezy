import { useState, useEffect, useCallback, useRef, RefObject } from 'react';
import { applyWordMarginPagination, A4_PAGE_HEIGHT } from '../utils/pageSplitManager';

export const A4_PAGE_HEIGHT_PX = A4_PAGE_HEIGHT;

export interface PaginationInfo {
  totalHeight: number;
  totalPages: number;
  pageBreakPositions: number[];
  isSinglePage: boolean;
  recalculate: () => void;
}

export const usePaginationTracker = (
  containerRef: RefObject<HTMLElement>,
  itemSelector: string = '.cv-auto-page-break'
): PaginationInfo => {
  const [pagination, setPagination] = useState<PaginationInfo>({
    totalHeight: A4_PAGE_HEIGHT_PX,
    totalPages: 1,
    pageBreakPositions: [],
    isSinglePage: true,
    recalculate: () => {},
  });

  const isRunningRef = useRef(false);

  const calculatePagination = useCallback(() => {
    const el = containerRef.current;
    if (!el || isRunningRef.current) return;

    isRunningRef.current = true;
    requestAnimationFrame(() => {
      try {
        const { totalPages, pageBreaks } = applyWordMarginPagination(el);
        const height = Math.max(el.scrollHeight, totalPages * A4_PAGE_HEIGHT_PX);

        setPagination({
          totalHeight: height,
          totalPages,
          pageBreakPositions: pageBreaks,
          isSinglePage: totalPages === 1,
          recalculate: calculatePagination,
        });
      } finally {
        isRunningRef.current = false;
      }
    });
  }, [containerRef, itemSelector]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    calculatePagination();

    // ResizeObserver watches dimension changes
    const resizeObserver = new ResizeObserver(() => {
      calculatePagination();
    });
    resizeObserver.observe(el);

    // MutationObserver watches content/text changes
    const mutationObserver = new MutationObserver(() => {
      calculatePagination();
    });

    mutationObserver.observe(el, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    // Window resize also affects typography flow
    window.addEventListener('resize', calculatePagination);

    return () => {
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener('resize', calculatePagination);
    };
  }, [containerRef, calculatePagination]);

  return pagination;
};
