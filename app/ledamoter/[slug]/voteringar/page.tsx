import type { Metadata } from "next";
import { FilterForm } from "@/components/filter-form";
import { BallotLine, ChoiceMark, Empty, Pagination } from "@/components/ui";
import { getMeta, getPerson, getPersonVotes } from "@/lib/api";
import { formatNumber } from "@/lib/format";
import { CHOICES, choiceOf } from "@/lib/labels";
import { one, pageNumber } from "@/lib/url";

export async function generateMetadata({ params }: PageProps<"/ledamoter/[slug]/voteringar">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPerson(slug);
  return {
    title: `Så har ${p.first_name} ${p.last_name} röstat`,
    alternates: { canonical: `/ledamoter/${slug}/voteringar` },
  };
}

export default async function PersonVotes({ params, searchParams }: PageProps<"/ledamoter/[slug]/voteringar">) {
  const [{ slug }, search] = await Promise.all([params, searchParams]);
  const query = {
    q: one(search, "q"),
    rost: one(search, "rost"),
    riksmote: one(search, "riksmote"),
    utskott: one(search, "utskott"),
    avvek: one(search, "avvek") ? "1" : undefined,
  };
  const page = pageNumber(search);
  const [meta, result] = await Promise.all([
    getMeta(),
    getPersonVotes(slug, {
      q: query.q,
      choice: query.rost,
      session: query.riksmote,
      committee: query.utskott,
      differed: Boolean(query.avvek),
      page,
    }),
  ]);
  const path = `/ledamoter/${slug}/voteringar`;
  return (
    <div className="space-y-5">
      <h2 className="sr-only">Voteringar</h2>
      <FilterForm key={JSON.stringify(query)} action={path} className="panel grid items-end gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="space-y-1 text-sm font-semibold">
          Sök ämne
          <input type="search" name="q" defaultValue={query.q} maxLength={100} className="field font-normal" />
        </label>
        <label className="space-y-1 text-sm font-semibold">
          Röst
          <select name="rost" defaultValue={query.rost ?? ""} className="field font-normal">
            <option value="">Alla</option>
            {CHOICES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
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
        <label className="flex h-11 items-center gap-2 text-sm font-semibold sm:col-span-2 lg:col-span-4">
          <input type="checkbox" name="avvek" value="1" defaultChecked={Boolean(query.avvek)} className="size-4 accent-accent" />
          Bara röster som avvek från partiets majoritet
        </label>
      </FilterForm>
      <p role="status"><strong>{formatNumber(result.total)}</strong> {result.total === 1 ? "votering" : "voteringar"}</p>
      {result.items.length === 0 ? (
        <Empty>Inga voteringar matchar filtren.</Empty>
      ) : (
        <ul className="panel divide-y divide-line">
          {result.items.map(({ ballot, choice, party_majority }) => (
            <li key={ballot.id} className="grid gap-x-6 gap-y-1 p-4 sm:grid-cols-[1fr_11rem]">
              <BallotLine ballot={ballot} />
              <div className="text-sm">
                <ChoiceMark choice={choice} />
                {choice !== "absent" && party_majority && party_majority !== choice && (
                  <p className="text-muted">Partiets majoritet: {choiceOf(party_majority).label.toLowerCase()}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination path={path} query={query} page={page} pageSize={result.page_size} total={result.total} />
    </div>
  );
}
