import type { Metadata } from "next";
import { FilterForm } from "@/components/filter-form";
import { BallotRow, Empty, Pagination, VoteLegend } from "@/components/ui";
import { getBallots, getMeta } from "@/lib/api";
import { formatNumber } from "@/lib/format";
import { one, pageNumber } from "@/lib/url";

export const metadata: Metadata = {
  title: "Voteringar",
  description: "Riksdagens voteringar med resultat och hur varje ledamot röstade.",
  alternates: { canonical: "/voteringar" },
};

export default async function Ballots({ searchParams }: PageProps<"/voteringar">) {
  const search = await searchParams;
  const query = { q: one(search, "q"), riksmote: one(search, "riksmote"), utskott: one(search, "utskott") };
  const page = pageNumber(search);
  const [meta, result] = await Promise.all([
    getMeta(),
    getBallots({ q: query.q, session: query.riksmote, committee: query.utskott, page }),
  ]);
  return (
    <div className="space-y-6">
      <h1 className="title">Voteringar</h1>
      <FilterForm key={JSON.stringify(query)} action="/voteringar" className="panel grid gap-4 p-4 sm:grid-cols-3">
        <label className="space-y-1 text-sm font-semibold">
          Sök ämne
          <input type="search" name="q" defaultValue={query.q} maxLength={100} className="field font-normal" />
        </label>
        <label className="space-y-1 text-sm font-semibold">
          Riksmöte
          <select name="riksmote" defaultValue={query.riksmote ?? ""} className="field font-normal">
            <option value="">Alla</option>
            {meta.sessions.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="space-y-1 text-sm font-semibold">
          Utskott
          <select name="utskott" defaultValue={query.utskott ?? ""} className="field font-normal">
            <option value="">Alla</option>
            {meta.committees.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </label>
      </FilterForm>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status"><strong>{formatNumber(result.total)}</strong> {result.total === 1 ? "votering" : "voteringar"}</p>
        <VoteLegend />
      </div>
      {result.items.length === 0 ? (
        <Empty>Inga voteringar matchar filtren.</Empty>
      ) : (
        <ul className="panel divide-y divide-line">
          {result.items.map((b) => <BallotRow key={b.id} ballot={b} />)}
        </ul>
      )}
      <Pagination path="/voteringar" query={query} page={page} pageSize={result.page_size} total={result.total} />
    </div>
  );
}
