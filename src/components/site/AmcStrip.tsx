import { AMCS, SIF_AMCS } from "@/lib/content";
import { useSite } from "@/lib/use-site";

function Chips({ names, label }: { names: readonly string[]; label: string }) {
  return (
    <ul aria-label={label} className="flex flex-wrap justify-center gap-2.5">
      {names.map((n) => (
        <li
          key={n}
          className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium shadow-soft"
        >
          {n}
        </li>
      ))}
    </ul>
  );
}

/** AMC names as text chips. SIF houses appear only when SIF distribution (SIFD) is enabled in settings. */
export function AmcStrip() {
  const { compliance } = useSite();
  return (
    <div className="space-y-6">
      <Chips names={AMCS} label="Mutual fund houses" />
      {compliance.sif && (
        <div>
          <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Specialised Investment Funds (SIF)
          </p>
          <Chips names={SIF_AMCS} label="Specialised Investment Funds" />
        </div>
      )}
    </div>
  );
}
