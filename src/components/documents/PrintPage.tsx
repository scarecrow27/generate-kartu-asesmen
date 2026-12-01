import React from 'react';
import type { FontPreset, PaperOrientation, PaperSize } from '../../types';

interface PrintPageProps {
  paper: PaperSize;
  orientation: PaperOrientation;
  fontPreset: FontPreset;
  bindingMargin?: boolean;
  children: React.ReactNode;
}

export const PrintPage: React.FC<PrintPageProps> = ({
  paper,
  orientation,
  fontPreset,
  bindingMargin = false,
  children,
}) => {
  const fontClass = fontPreset === 'modern' ? 'doc-font-modern' : 'doc-font-classic';
  const bindingClass = bindingMargin ? 'print-page--binding' : '';

  return (
    <section
      data-paper={paper}
      data-orientation={orientation}
      className={`print-page ${fontClass} ${bindingClass} shadow-md mx-auto`}
    >
      {children}
    </section>
  );
};
