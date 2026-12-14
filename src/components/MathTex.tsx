import React from 'react';
import katex from 'katex';

interface MathTexProps {
  tex: string;
  display?: boolean;
  className?: string;
}

function upgradeInlineFractions(tex: string, display: boolean): string {
  if (display) return tex;
  // Upgrade inline \frac{...} to \dfrac{...} so numerators/denominators are full-size and never tiny
  return tex.replace(/(^|[^a-zA-Z])\\frac(?=\s*\{)/g, '$1\\dfrac');
}

export const MathTex: React.FC<MathTexProps> = ({ tex, display = false, className = '' }) => {
  const prepared = upgradeInlineFractions(tex, display);
  const html = katex.renderToString(prepared, {
    displayMode: display,
    throwOnError: false,
    strict: false,
  });

  if (display) {
    return (
      <div
        className={`my-1 overflow-x-auto ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={`inline ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface RichMathTextProps {
  text: string;
  className?: string;
}

/**
 * Renders prose containing inline `$ ... $` LaTeX segments cleanly with KaTeX.
 */
export const RichMathText: React.FC<RichMathTextProps> = ({ text, className = '' }) => {
  const parts = text.split(/(\$[^$]+\$)/g);
  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.startsWith('$') && part.endsWith('$') && part.length >= 2) {
          const inner = part.slice(1, -1);
          return <MathTex key={idx} tex={inner} />;
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </span>
  );
};
