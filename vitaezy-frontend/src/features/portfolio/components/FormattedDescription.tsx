import React from 'react';

interface FormattedDescriptionProps {
  text?: string;
  className?: string;
}

/**
 * Parses and renders lightweight markdown styling:
 * - Bold text: **text**
 * - Links: [label](url)
 * - Bullet list items: Lines starting with -, *, or •
 */
export const FormattedDescription: React.FC<FormattedDescriptionProps> = ({
  text,
  className = '',
}) => {
  if (!text || text.trim() === '') return null;

  const lines = text.split('\n');

  // Helper to parse inline **bold** and [links](url)
  const parseInline = (lineContent: string) => {
    // Regex for matching **bold** and [text](url)
    const tokens: React.ReactNode[] = [];
    const pattern = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = pattern.exec(lineContent)) !== null) {
      // Push preceding plain text
      if (match.index > lastIndex) {
        tokens.push(lineContent.substring(lastIndex, match.index));
      }

      const raw = match[0];
      if (raw.startsWith('**') && raw.endsWith('**')) {
        const boldText = raw.slice(2, -2);
        tokens.push(
          <strong key={match.index} className="font-semibold text-inherit">
            {boldText}
          </strong>
        );
      } else if (raw.startsWith('[') && raw.includes('](') && raw.endsWith(')')) {
        const label = raw.substring(1, raw.indexOf(']('));
        const url = raw.substring(raw.indexOf('](') + 2, raw.length - 1).trim();
        const isSafeUrl = /^(https?:\/\/|mailto:|tel:|\/)/i.test(url);

        tokens.push(
          isSafeUrl ? (
            <a
              key={match.index}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline font-medium inline-flex items-center gap-0.5"
              onClick={(e) => e.stopPropagation()}
            >
              {label}
            </a>
          ) : (
            <span key={match.index} className="underline text-inherit">
              {label}
            </span>
          )
        );
      }


      lastIndex = pattern.lastIndex;
    }

    // Push remaining plain text
    if (lastIndex < lineContent.length) {
      tokens.push(lineContent.substring(lastIndex));
    }

    return tokens.length > 0 ? tokens : lineContent;
  };

  const renderedBlocks: React.ReactNode[] = [];
  let currentListItems: React.ReactNode[] = [];

  const flushList = () => {
    if (currentListItems.length > 0) {
      renderedBlocks.push(
        <ul key={`list-${renderedBlocks.length}`} className="space-y-1.5 my-1.5 list-none pl-0">
          {currentListItems}
        </ul>
      );
      currentListItems = [];
    }
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList();
      return;
    }

    const isBullet = trimmed.startsWith('- ') || trimmed.startsWith('* ') || trimmed.startsWith('• ');

    if (isBullet) {
      const cleanContent = trimmed.replace(/^[-*•]\s+/, '');
      currentListItems.push(
        <li key={idx} className="flex items-start gap-2.5 text-inherit leading-relaxed">
          <span 
            className="w-1.5 h-1.5 rounded-full mt-[0.55rem] shrink-0 bg-primary opacity-80" 
            aria-hidden="true" 
          />
          <span className="flex-1 leading-relaxed text-inherit">{parseInline(cleanContent)}</span>
        </li>
      );
    } else {
      flushList();
      renderedBlocks.push(
        <p key={idx} className="leading-relaxed mb-2 last:mb-0 text-inherit">
          {parseInline(line)}
        </p>
      );
    }
  });

  flushList();

  return <div className={`space-y-1.5 text-inherit ${className}`}>{renderedBlocks}</div>;
};
