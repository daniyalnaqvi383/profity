import Breadcrumbs from "./Breadcrumbs";

export default function ListingHeader({
  crumbs, title, description, color, eyebrow, children,
}: {
  crumbs: { name: string; path?: string }[];
  title: string;
  description?: string;
  color?: string;
  eyebrow?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="border-b border-line pb-10 pt-8">
      <Breadcrumbs items={crumbs} />
      <div className="mt-10 flex gap-5">
        {color ? <span className="w-2.5 shrink-0 rounded-full" style={{ background: color }} aria-hidden="true" /> : null}
        <div>
          {eyebrow ? <p className="font-semibold text-ink-3">{eyebrow}</p> : null}
          <h1 className="text-[clamp(2.25rem,1.5rem+2.6vw,3.6rem)] font-extrabold leading-[1.04] tracking-[-0.025em] text-balance">{title}</h1>
          {description ? <p className="mt-4 max-w-2xl font-serif text-lg leading-relaxed text-ink-2">{description}</p> : null}
          {children}
        </div>
      </div>
    </header>
  );
}
