import type { ReactNode } from "react";

type SectionNoteProps = { text: string; side: "left" | "right" };

export type PortfolioSectionProps = {
  id: string;
  title: string;
  children: ReactNode;
  className?: string;
  headingSuffix?: ReactNode;
  headingAction?: ReactNode;
  note?: SectionNoteProps;
};

export function SectionNote({ text, side }: SectionNoteProps) {
  return <span className={`section-note section-note-${side}`} aria-hidden="true">{text} <span /></span>;
}

export default function PortfolioSection({
  id, title, children, className, headingSuffix, headingAction, note,
}: PortfolioSectionProps) {
  const titleId = `${id}-title`;

  return (
    <section id={id} className={className ? `portfolio-section ${className}` : "portfolio-section"} aria-labelledby={titleId}>
      <div className="section-heading">
        <h2 id={titleId}>{title}{headingSuffix}</h2>
        {headingAction}
        {note && <SectionNote {...note} />}
      </div>
      {children}
    </section>
  );
}
