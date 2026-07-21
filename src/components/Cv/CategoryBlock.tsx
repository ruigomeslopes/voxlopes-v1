type Props = {title: string; children: React.ReactNode};

// Non-temporal CV sections (skills, languages, certificates, awards, volunteering).
// On mobile it renders as a <details> accordion; open by default on >= md via CSS.
export function CategoryBlock({title, children}: Props) {
  return (
    <details className="mb-6" open data-testid="cv-block">
      <summary className="cursor-pointer md:cursor-default">
        <h2 className="inline font-mono-hud text-sm uppercase tracking-[0.15em] text-text">{title}</h2>
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}
