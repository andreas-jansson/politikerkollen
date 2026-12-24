import Link from "next/link";
import { Empty, SourceNote } from "@/components/ui";
import type { Pay, Source } from "@/lib/api";
import { formatDate, formatKronor, formatPercent } from "@/lib/format";

const MESSAGES = {
  missing: "Arvodesreglerna är inte hämtade ännu.",
  leave: "Personen är ledig. Rätten till arvode beror då på skälet, som riksdagen inte anger. Därför räknar vi inte ut något belopp.",
  none: "Personen har ingen roll i riksdagen eller regeringen i dag som vi vet ger månadsarvode.",
};

export function PaySection({ pay }: { pay: Pay | null }) {
  const sources = [...new Map(pay?.items.map((i) => [i.source.url, i.source])).values()];
  return (
    <section aria-labelledby="arvode" className="space-y-3">
      <div>
        <h2 id="arvode" className="heading">Arvode</h2>
        <p className="text-muted">
          Vad rollerna ger rätt till, inte vad som har betalats ut. <Link href="/metod#arvode" className="link">Så räknar vi</Link>
        </p>
      </div>
      {pay?.status === "paid" ? (
        <div className="panel">
          <p className="p-5">
            <span className="text-3xl font-bold">{formatKronor(pay.total)}</span> <span className="text-muted">per månad före skatt</span>
          </p>
          {pay.items.length > 1 || pay.items[0].percent !== null ? (
            <ul className="divide-y divide-line border-t border-line">
              {pay.items.map((item) => (
                <li key={item.label} className="flex items-baseline justify-between gap-x-6 px-5 py-3">
                  <span>
                    {item.label}
                    {item.percent !== null && <span className="block text-sm text-muted">{formatPercent(item.percent)} av ledamotsarvodet</span>}
                  </span>
                  <strong className="whitespace-nowrap tabular-nums">{formatKronor(item.amount)}</strong>
                </li>
              ))}
            </ul>
          ) : (
            <p className="border-t border-line px-5 py-3">{pay.items[0].label}</p>
          )}
          {pay.upcoming && (
            <p className="border-t border-line px-5 py-3 text-sm text-muted">
              Från {formatDate(pay.upcoming.valid_from)} blir beloppet {formatKronor(pay.upcoming.total)} med samma roller, enligt redan fattade beslut.
            </p>
          )}
        </div>
      ) : (
        <Empty>{MESSAGES[pay?.status ?? "missing"]}</Empty>
      )}
      {pay && pay.not_included.length > 0 && (
        <p className="text-sm text-muted">Kan ge ytterligare arvode som vi inte kan räkna ut: {pay.not_included.join("; ")}.</p>
      )}
      <PaySources sources={sources} />
    </section>
  );
}

function PaySources({ sources }: { sources: Source[] }) {
  return sources.map((source) => (
    <SourceNote key={source.url} source={source} label={source.url.includes("/sfs-") ? "Källa för tillägg" : "Källa för arvodet"} />
  ));
}
