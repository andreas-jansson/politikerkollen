import type { Metadata } from "next";
import { TableScroll } from "@/components/ui";
import { getMeta, getSources } from "@/lib/api";
import { formatNumber, formatShare, formatTime } from "@/lib/format";

export const metadata: Metadata = {
  title: "Datakällor",
  description: "Vilka källor Politikerkollen använder, när de senast hämtades och vad som saknas.",
  alternates: { canonical: "/datakallor" },
};

const PUBLISHERS = [
  {
    key: "riksdagen",
    name: "Sveriges riksdag",
    url: "https://data.riksdagen.se/",
    text: "Ledamöter, uppdrag, voteringar, motioner, interpellationer, skriftliga frågor, kammarens protokoll, konstitutionsutskottets granskning, beslutade arvoden och lagarna om arvodestillägg.",
  },
  {
    key: "valmyndigheten",
    name: "Valmyndigheten",
    url: "https://www.val.se/valresultat-och-statistik/statistik-och-data",
    text: "Invalda ledamöter, efterträdare och personröster i riksdagsvalet 2026.",
  },
];

export default async function SourcesPage() {
  const [sources, meta] = await Promise.all([getSources(), getMeta()]);
  const coverage = [
    { label: "Tjänstgörande ledamöter", value: `${formatNumber(meta.current_members)} av 349` },
    { label: "Voteringar med rubrik för förslagspunkten", value: formatShare(sources.ballots_with_heading, sources.ballots_with_point) },
    { label: "Invalda med säker koppling till en profil", value: `${formatNumber(sources.seats_verified)} av ${formatNumber(sources.seats_total)}` },
  ];
  return (
    <div className="space-y-10">
      <h1 className="title">Datakällor</h1>
      <dl className="grid gap-3 sm:grid-cols-3">
        {coverage.map((c) => (
          <div key={c.label} className="panel flex flex-col-reverse justify-end gap-1 p-4">
            <dt className="text-sm text-muted">{c.label}</dt>
            <dd className="text-2xl font-bold">{c.value}</dd>
          </div>
        ))}
      </dl>
      {PUBLISHERS.map((p) => (
        <section key={p.key} aria-labelledby={p.key} className="space-y-3">
          <div>
            <h2 id={p.key} className="heading"><a href={p.url} rel="noopener" className="link">{p.name}</a></h2>
            <p className="text-muted">{p.text}</p>
          </div>
          <TableScroll label={`Hämtningar från ${p.name}`}>
            <table className="w-full min-w-160 text-left text-sm">
              <thead className="border-b border-line text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Uppgifter</th>
                  <th scope="col" className="px-4 font-semibold">Senast hämtat</th>
                  <th scope="col" className="px-4 text-right font-semibold">Poster</th>
                  <th scope="col" className="px-4 text-right font-semibold">Fel</th>
                  <th scope="col" className="px-4 font-semibold">Saknas i källan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {sources.datasets.filter((d) => d.source_key === p.key).map((d) => (
                  <tr key={d.dataset}>
                    <th scope="row" className="px-4 py-3 font-semibold first-letter:uppercase">{d.dataset}</th>
                    <td className="px-4">
                      {d.last_success_at ? formatTime(d.last_success_at) : "Aldrig"}
                      {d.last_status === "failed" && <span className="block text-muted">Försöket {formatTime(d.last_started_at)} misslyckades</span>}
                    </td>
                    <td className="px-4 text-right">{formatNumber(d.rows_imported)}</td>
                    <td className="px-4 text-right">{formatNumber(d.rows_failed)}</td>
                    <td className="px-4 text-muted">{Object.entries(d.missing_fields).map(([k, n]) => `${k} (${n})`).join(", ") || "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        </section>
      ))}
    </div>
  );
}
