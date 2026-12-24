import type { Metadata } from "next";
import Link from "next/link";
import { Empty, SourceNote, TableScroll } from "@/components/ui";
import { getPayRules, type PayKind, type PayRules } from "@/lib/api";
import { formatDate, formatKronor, formatPercent } from "@/lib/format";

export const metadata: Metadata = {
  title: "Arvoden i riksdagen och regeringen",
  description: "Vad riksdagsledamöter, talman och statsråd får i arvode per månad, vilka tillägg som finns och hur beloppen har ändrats.",
  alternates: { canonical: "/arvoden" },
};

const KINDS: Record<PayKind, string> = {
  member: "Riksdagsledamot",
  minister: "Statsråd",
  prime_minister: "Statsminister och talman",
};

export default async function PayPage() {
  const rules = await getPayRules();
  return (
    <div className="space-y-12">
      <div className="space-y-3">
        <h1 className="title">Arvoden</h1>
        <p className="max-w-2xl text-lg text-muted">
          Beslutade belopp per månad före skatt. Kostnadsersättningar och sammanträdesarvoden ingår inte. <Link href="/metod#arvode" className="link">Så räknar vi</Link>
        </p>
      </div>
      {rules.rates.length === 0 ? <Empty>Arvodesreglerna är inte hämtade ännu.</Empty> : <Rules rules={rules} />}
    </div>
  );
}

function Rules({ rules }: { rules: PayRules }) {
  const laws = [...new Map(rules.supplements.map((s) => [s.source.url, s])).values()];
  return (
    <>
      <dl className="grid gap-3 sm:grid-cols-3">
        {rules.rates.map((r) => {
          const next = r.rates.findLast((x) => x.valid_from > rules.date);
          return (
            <div key={r.kind} className="panel space-y-1 p-4">
              <dt className="text-sm text-muted">{KINDS[r.kind]}</dt>
              <dd className="text-2xl font-bold">{formatKronor(r.current)}</dd>
              {next && <dd className="text-sm text-muted">{formatKronor(next.amount)} från {formatDate(next.valid_from)}</dd>}
            </div>
          );
        })}
      </dl>

      <section aria-labelledby="tillagg" className="space-y-3">
        <div>
          <h2 id="tillagg" className="heading">Tillägg</h2>
          <p className="max-w-2xl text-muted">Lagen anger tilläggen i procent av ledamotsarvodet. Den som har flera av uppdragen får flera tillägg.</p>
        </div>
        <TableScroll label="Tillägg per uppdrag">
          <table className="w-full min-w-160 text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Uppdrag</th>
                <th scope="col" className="px-4 font-semibold">Organ</th>
                <th scope="col" className="px-4 text-right font-semibold">Andel</th>
                <th scope="col" className="px-4 text-right font-semibold">Per månad</th>
                <th scope="col" className="px-4 font-semibold">Lagrum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rules.supplements.map((s) => (
                <tr key={`${s.organ_code}-${s.role}`}>
                  <th scope="row" className="px-4 py-3 font-semibold">{s.role}</th>
                  <td className="px-4">{s.organ_name}</td>
                  <td className="px-4 text-right">{formatPercent(s.percent)}</td>
                  <td className="whitespace-nowrap px-4 text-right">{formatKronor(s.amount)}</td>
                  <td className="px-4"><a href={s.source.url} rel="noopener" className="link">{s.provision}</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
        {laws.map((s) => <SourceNote key={s.source.url} source={s.source} label={`Källa för ${s.provision.slice(s.provision.indexOf("lagen"))}`} />)}
      </section>

      <section aria-labelledby="historik" className="space-y-3">
        <h2 id="historik" className="heading">Så har beloppen ändrats</h2>
        <div className="grid items-start gap-6 lg:grid-cols-3">
          {rules.rates.map((r) => (
            <div key={r.kind} className="space-y-2">
              <div className="panel">
                <table className="w-full text-left text-sm">
                  <caption className="px-4 pt-3 text-left text-base font-semibold">{r.kind === "prime_minister" ? "Statsminister" : KINDS[r.kind]}</caption>
                  <thead className="border-b border-line text-muted">
                    <tr>
                      <th scope="col" className="px-4 py-2 font-semibold">Från</th>
                      <th scope="col" className="px-4 text-right font-semibold">Per månad</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {r.rates.map((x) => (
                      <tr key={x.valid_from}>
                        <td className="px-4 py-2">{formatDate(x.valid_from)}</td>
                        <td className="px-4 text-right">{formatKronor(x.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <SourceNote source={r.source} />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
