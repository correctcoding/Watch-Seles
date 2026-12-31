// Section heading: gold eyebrow, English display title, optional Bangla line.
interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitleBn?: string;
}

export default function SectionHeading({
  eyebrow,
  title,
  subtitleBn,
}: SectionHeadingProps) {
  return (
    <div className="mb-8">
      {eyebrow && (
        <p className="text-xs uppercase tracking-[0.3em] text-gold">{eyebrow}</p>
      )}
      <h2 className="mt-2 font-display text-2xl sm:text-3xl">{title}</h2>
      {subtitleBn && (
        <p className="mt-2 font-bangla text-sm text-mist">{subtitleBn}</p>
      )}
      <div className="gold-line mt-4 w-24" aria-hidden />
    </div>
  );
}
