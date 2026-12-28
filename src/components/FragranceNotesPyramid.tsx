import { BrillianceStarIcon, HeartAccordIcon, OudhDropIcon } from "./LuxuryIcons";

export function FragranceNotesPyramid({
  topNotes,
  heartNotes,
  baseNotes,
  longevity = "8–12 Hours",
  concentration = "Extrait de Parfum",
}: {
  topNotes: string;
  heartNotes: string;
  baseNotes: string;
  longevity?: string;
  concentration?: string;
}) {
  const layers = [
    {
      label: "Top Notes",
      icon: BrillianceStarIcon,
      text: topNotes || "Bright aromatic opening crafted for an unforgettable first impression.",
      width: "w-1/3",
      opacity: "opacity-100",
    },
    {
      label: "Heart Notes",
      icon: HeartAccordIcon,
      text: heartNotes || "Opulent floral and spiced core that defines the fragrance character.",
      width: "w-2/3",
      opacity: "opacity-75",
    },
    {
      label: "Base Notes",
      icon: OudhDropIcon,
      text: baseNotes || "Warm resinous amber, creamy vanilla, and musk that linger for hours.",
      width: "w-full",
      opacity: "opacity-50",
    },
  ];

  return (
    <div className="lux-card rounded-2xl p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-serif text-2xl font-medium" style={{ color: "var(--text)" }}>
          Fragrance Notes Pyramid
        </h3>
        <div className="flex flex-wrap gap-2 text-[11px] font-medium" style={{ color: "var(--gold)" }}>
          <span className="rounded-full border px-3 py-1" style={{ borderColor: "var(--border-strong)" }}>
            {concentration}
          </span>
          <span className="rounded-full border px-3 py-1" style={{ borderColor: "var(--border-strong)" }}>
            {longevity}
          </span>
        </div>
      </div>

      {/* Visual Pyramid Bars */}
      <div className="mb-6 flex flex-col items-center gap-1.5" aria-hidden="true">
        {layers.map((layer) => (
          <div
            key={layer.label}
            className={`h-1.5 rounded-full ${layer.width} ${layer.opacity}`}
            style={{ background: "var(--gold)" }}
          />
        ))}
      </div>

      <div className="divide-y" style={{ borderColor: "var(--border)" }}>
        {layers.map((layer) => {
          const Icon = layer.icon;
          return (
            <div key={layer.label} className="grid grid-cols-1 gap-2 py-3.5 sm:grid-cols-[132px_1fr]" style={{ borderColor: "var(--border)" }}>
              <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: "var(--gold)" }}>
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {layer.label}
              </div>
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                {layer.text}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
