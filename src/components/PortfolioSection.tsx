import type { ReactNode } from "react";

type SectionNoteProps = { text: string; side: "left" | "right" };

export type PortfolioSectionProps = {
  id: string;
  title: string;
  children: ReactNode;
  /** Class on the outer section for styles specific to this entry. */
  className?: string;
  /** Inline content inside the h2, such as a count computed from the data. */
  headingSuffix?: ReactNode;
  /** A sibling of the h2 for a link or button, such as View profile. */
  headingAction?: ReactNode;
  /** Handwritten margin annotation. Its placement adapts to the available width. */
  note?: SectionNoteProps;
};

/** Notes are decorative and may disappear on small screens. Keep essential text in the heading. */
export function SectionNote({ text, side }: SectionNoteProps) {
  return <span className={`section-note section-note-${side}`} aria-hidden="true">{text} <span /></span>;
}

export default function PortfolioSection({
  id, title, children, className, headingSuffix, headingAction, note,
}: PortfolioSectionProps) {
  // Each section doubles as a named landmark and a programmatic focus target for search.
  const titleId = `${id}-title`;

  return (
    <section id={id} tabIndex={-1} className={className ? `portfolio-section ${className}` : "portfolio-section"} aria-labelledby={titleId}>
      <div className="section-heading">
        <h2 id={titleId}>{title}{headingSuffix}</h2>
        {headingAction}
        {note && <SectionNote {...note} />}
      </div>
      {/* Changes here affect every section. For one section, edit its content component. */}
      {children}
    </section>
  );
}
