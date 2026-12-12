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
  return (
    <div
      className="mt-8 rounded-xl border p-6"
      style={{ background: "var(--bg-card)", borderColor: "var(--border-strong)" }}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-serif text-2xl gold-text">Fragrance Notes Pyramid</h3>
        <div className="flex gap-2 text-[10px] font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--gold)" }}>
          <span className="rounded-full border px-2.5 py-1" style={{ borderColor: "var(--border-strong)" }}>
            {concentration}
          </span>
          <span className="rounded-full border px-2.5 py-1" style={{ borderColor: "var(--border-strong)" }}>
            {longevity}
          </span>
        </div>
      </div>

      {/* Visual Pyramid Bars */}
      <div className="mb-5 flex flex-col items-center gap-1.5">
        <div className="h-2 w-1/3 rounded-full" style={{ background: "var(--gold-gradient)" }} />
        <div className="h-2 w-2/3 rounded-full opacity-80" style={{ background: "var(--gold-gradient)" }} />
        <div className="h-2 w-full rounded-full opacity-60" style={{ background: "var(--gold-gradient)" }} />
      </div>

      <div className="divide-y" style={{ borderColor: "var(--border)" }}>
        <div className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-[120px_1fr]">
          <div className="text-[11px] font-bold uppercase tracking-[0.16em]" style={{ color: "var(--gold)" }}>
            ▲ Top Notes
          </div>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            {topNotes || "Bright aromatic opening crafted for an unforgettable first impression."}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-[120px_1fr]" style={{ borderColor: "var(--border)" }}>
          <div className="text-[11px] font-bold uppercase tracking-[0.16em]" style={{ color: "var(--gold)" }}>
            ◆ Heart Notes
          </div>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            {heartNotes || "Opulent floral and spiced core that defines the fragrance character."}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-[120px_1fr]" style={{ borderColor: "var(--border)" }}>
          <div className="text-[11px] font-bold uppercase tracking-[0.16em]" style={{ color: "var(--gold)" }}>
            ■ Base Notes
          </div>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            {baseNotes || "Warm resinous amber, creamy vanilla, and musk that linger for hours."}
          </p>
        </div>
      </div>
    </div>
  );
}
