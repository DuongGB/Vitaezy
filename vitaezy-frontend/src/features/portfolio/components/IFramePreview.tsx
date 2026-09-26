import React, { useState, useRef, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { ErrorBoundary } from '@/shared/components/ErrorBoundary';

interface IFramePreviewProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  style?: React.CSSProperties;
}

/**
 * IFramePreview isolates the viewport so that CSS media queries (@media min-width / max-width)
 * and responsive utility classes (e.g. Tailwind sm:, md:, lg:, xl:) evaluate against the
 * exact simulated device container width (e.g. 390px for mobile, 768px for tablet),
 * making the studio preview 100% faithful to the real production web page.
 */
export const IFramePreview: React.FC<IFramePreviewProps> = ({
  children,
  className = '',
  title = 'Portfolio Preview Frame',
  style,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [mountNode, setMountNode] = useState<HTMLElement | null>(null);

  const syncHead = (doc: Document) => {
    try {
      // 1. Set standard meta viewport
      if (!doc.querySelector('meta[name="viewport"]')) {
        const metaViewport = doc.createElement('meta');
        metaViewport.name = 'viewport';
        metaViewport.content = 'width=device-width, initial-scale=1.0';
        doc.head.appendChild(metaViewport);
      }

      // 2. Clear old dynamic styles in iframe head while preserving meta
      const oldStyles = doc.head.querySelectorAll('style[data-preview-cloned], link[data-preview-cloned]');
      oldStyles.forEach((el) => el.remove());

      // 3. Mirror all style, link[rel="stylesheet"], and font links from parent document
      const parentStyleNodes = document.head.querySelectorAll(
        'style, link[rel="stylesheet"], link[rel="preconnect"], link[rel="dns-prefetch"], link[href*="fonts"]'
      );

      parentStyleNodes.forEach((el) => {
        if (el.tagName === 'STYLE') {
          const styleEl = doc.createElement('style');
          styleEl.setAttribute('data-preview-cloned', 'true');
          styleEl.textContent = el.textContent || '';

          // If textContent is empty, attempt to read cssRules from the stylesheet
          if (!styleEl.textContent && (el as HTMLStyleElement).sheet) {
            try {
              const rules = Array.from((el as HTMLStyleElement).sheet!.cssRules)
                .map((r) => r.cssText)
                .join('\n');
              styleEl.textContent = rules;
            } catch {
              // Ignore potential cross-origin stylesheet access restriction
            }
          }
          doc.head.appendChild(styleEl);
        } else if (el.tagName === 'LINK') {
          const clone = el.cloneNode(true) as HTMLElement;
          clone.setAttribute('data-preview-cloned', 'true');
          doc.head.appendChild(clone);
        }
      });
    } catch (err) {
      console.warn('IFramePreview: Error syncing styles to iframe head', err);
    }
  };

  useLayoutEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    let observer: MutationObserver | null = null;

    const setupIframe = () => {
      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      if (!doc || !doc.body) return;

      syncHead(doc);

      // Reset iframe html and body for smooth full-bleed rendering
      doc.documentElement.style.height = '100%';
      doc.documentElement.style.margin = '0';
      doc.documentElement.style.padding = '0';
      doc.documentElement.style.scrollBehavior = 'smooth';

      doc.body.style.height = '100%';
      doc.body.style.minHeight = '100%';
      doc.body.style.margin = '0';
      doc.body.style.padding = '0';
      doc.body.style.overflowX = 'hidden';
      doc.body.style.overflowY = 'auto';
      doc.body.style.background = 'transparent';

      setMountNode(doc.body);

      // Watch for Vite HMR stylesheet / <style> updates in the main application
      observer = new MutationObserver(() => {
        if (iframe.contentDocument) {
          syncHead(iframe.contentDocument);
        }
      });

      observer.observe(document.head, {
        childList: true,
        subtree: true,
      });
    };

    if (iframe.contentDocument?.readyState === 'complete') {
      setupIframe();
    } else {
      iframe.addEventListener('load', setupIframe);
    }

    return () => {
      if (observer) {
        observer.disconnect();
      }
      iframe.removeEventListener('load', setupIframe);
    };
  }, []);

  return (
    <iframe
      ref={iframeRef}
      title={title}
      className={`w-full h-full border-0 block ${className}`}
      style={{
        border: 'none',
        width: '100%',
        height: '100%',
        display: 'block',
        ...style,
      }}
    >
      {mountNode &&
        createPortal(
          <ErrorBoundary
            fallbackTitle="Lỗi hiển thị bản xem trước"
            fallbackMessage="Không thể hiển thị bản xem trước với dữ liệu hiện tại. Vui lòng kiểm tra lại cấu hình."
          >
            {children}
          </ErrorBoundary>,
          mountNode
        )}
    </iframe>
  );
};
