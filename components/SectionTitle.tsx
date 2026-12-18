export function SectionTitle({
  eyebrow,
  title,
  description
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="max-w-3xl">
      {eyebrow && (
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-blue">{eyebrow}</p>
      )}
      <h1 className="text-4xl font-medium leading-tight tracking-[-0.04em] md:text-5xl">{title}</h1>
      {description && <p className="mt-5 max-w-2xl text-base leading-7 text-secondary">{description}</p>}
    </div>
  );
}
