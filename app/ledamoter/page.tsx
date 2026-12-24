import type { Metadata } from "next";
import Link from "next/link";
import { FilterForm } from "@/components/filter-form";
import { Empty, Pagination, PartyMark, Portrait, TableScroll } from "@/components/ui";
import { getMeta, getPersons, type PersonSummary } from "@/lib/api";
import { formatNumber, UNKNOWN } from "@/lib/format";
import { many, one, pageNumber, withQuery } from "@/lib/url";

export const metadata: Metadata = {
  title: "Ledamöter",
  description: "Sök och filtrera riksdagens ledamöter efter namn, parti, valkrets och utskott.",
  alternates: { canonical: "/ledamoter" },
};

const PATH = "/ledamoter";
const STATUS = { nuvarande: "current", lediga: "on_leave", tidigare: "former", alla: "all" } as const;
const SORT = { namn: "name", parti: "party", valkrets: "constituency", fodelsear: "birth_year" } as const;

export default async function Members({ searchParams }: PageProps<"/ledamoter">) {
  const params = await searchParams;
  const status = one(params, "status") ?? "nuvarande";
  const sort = one(params, "sortering") ?? "namn";
  const query = {
    q: one(params, "q"),
    parti: many(params, "parti"),
    valkrets: one(params, "valkrets"),
    utskott: one(params, "utskott"),
    status: status === "nuvarande" ? undefined : status,
    sortering: sort === "namn" ? undefined : sort,
    vy: one(params, "vy") === "tabell" ? "tabell" : undefined,
  };
  const page = pageNumber(params);
  const [meta, result] = await Promise.all([
    getMeta(),
    getPersons({
      q: query.q,
      party: query.parti,
      constituency: query.valkrets,
      committee: query.utskott,
      status: STATUS[status as keyof typeof STATUS] ?? "current",
      sort: SORT[sort as keyof typeof SORT] ?? "name",
      page,
    }),
  ]);
  const filtered = Boolean(query.q || query.parti.length || query.valkrets || query.utskott || query.status);

  return (
    <div className="space-y-6">
      <h1 className="title">Ledamöter</h1>
      {/* key: fälten följer adressen även när man går bakåt eller rensar */}
      <FilterForm key={JSON.stringify(query)} action={PATH} className="panel grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <label className="space-y-1 text-sm font-semibold sm:col-span-2 lg:col-span-1">
          Namn
          <input type="search" name="q" defaultValue={query.q} maxLength={100} className="field font-normal" />
        </label>
        <Select name="valkrets" label="Valkrets" value={query.valkrets} empty="Alla" options={meta.constituencies.map((c) => [c.value, `${c.label} (${c.count})`])} />
        <Select name="utskott" label="Utskott" value={query.utskott} empty="Alla" options={meta.committees.map((c) => [c.value, `${c.label} (${c.count})`])} />
        <Select name="status" label="Visa" value={status} options={[["nuvarande", "Tjänstgörande"], ["lediga", "Lediga, t.ex. statsråd"], ["tidigare", "Tidigare och övriga"], ["alla", "Alla"]]} />
        <Select name="sortering" label="Sortera på" value={sort} options={[["namn", "Efternamn"], ["parti", "Parti"], ["valkrets", "Valkrets"], ["fodelsear", "Födelseår"]]} />
        <fieldset className="sm:col-span-2 lg:col-span-5">
          <legend className="text-sm font-semibold">Parti</legend>
          <div className="flex flex-wrap gap-x-5">
            {meta.parties.map((p) => (
              <label key={p.code} className="flex h-11 items-center gap-2 text-sm">
                <input type="checkbox" name="parti" value={p.code} defaultChecked={query.parti.includes(p.code)} className="size-4 accent-accent" />
                <PartyMark code={p.code} name={p.name} />
              </label>
            ))}
          </div>
        </fieldset>
        {query.vy && <input type="hidden" name="vy" value={query.vy} />}
      </FilterForm>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status">
          <strong>{formatNumber(result.total)}</strong> {result.total === 1 ? "person" : "personer"}
          {filtered && (
            <>
              {" · "}
              <Link href={withQuery(PATH, { vy: query.vy })} className="link">Rensa filter</Link>
            </>
          )}
        </p>
        <div role="group" aria-label="Vy" className="flex rounded-md border border-line bg-surface p-0.5 text-sm font-semibold">
          {[undefined, "tabell"].map((vy) => (
            <Link
              key={vy ?? "kort"}
              href={withQuery(PATH, { ...query, vy, sida: page > 1 ? page : undefined })}
              aria-current={query.vy === vy ? "true" : undefined}
              className={`flex h-10 items-center rounded px-4 ${query.vy === vy ? "bg-accent text-accent-ink" : "text-muted hover:text-ink"}`}
            >
              {vy ? "Tabell" : "Kort"}
            </Link>
          ))}
        </div>
      </div>

      {result.items.length === 0 ? (
        <Empty>
          Ingen person matchar.{" "}
          {query.status === "alla" ? "Prova färre filter." : (
            <Link href={withQuery(PATH, { ...query, status: "alla" })} className="link">Sök även bland lediga och tidigare</Link>
          )}
        </Empty>
      ) : query.vy ? (
        <Table people={result.items} />
      ) : (
        <Cards people={result.items} />
      )}
      <Pagination path={PATH} query={query} page={page} pageSize={result.page_size} total={result.total} />
    </div>
  );
}

function Select({ name, label, value, empty, options }: { name: string; label: string; value?: string; empty?: string; options: string[][] }) {
  return (
    <label className="space-y-1 text-sm font-semibold">
      {label}
      <select name={name} defaultValue={value ?? ""} className="field font-normal">
        {empty && <option value="">{empty}</option>}
        {options.map(([v, text]) => (
          <option key={v} value={v}>{text}</option>
        ))}
      </select>
    </label>
  );
}

function Cards({ people }: { people: PersonSummary[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {people.map((p) => (
        <li key={p.slug} className="panel relative flex gap-4 p-3 hover:border-accent">
          <Portrait person={p} size={64} />
          <div className="min-w-0 self-center text-sm">
            <h2 className="text-base font-bold leading-tight">
              <Link href={`/ledamoter/${p.slug}`} className="after:absolute after:inset-0">
                {p.first_name} {p.last_name}
              </Link>
            </h2>
            <p className="mt-1"><PartyMark code={p.party?.code} name={p.party?.name} /></p>
            <p className="text-muted">{p.constituency ?? "Valkrets saknas"}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Table({ people }: { people: PersonSummary[] }) {
  return (
    <TableScroll label="Personer">
      <table className="w-full min-w-160 text-left text-sm">
        <thead className="border-b border-line text-muted">
          <tr>{["Namn", "Parti", "Valkrets", "Född", "Status"].map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-line">
          {people.map((p) => (
            <tr key={p.slug}>
              <th scope="row" className="px-4 py-3 font-semibold">
                <Link href={`/ledamoter/${p.slug}`} className="hover:underline">{p.last_name}, {p.first_name}</Link>
              </th>
              <td className="px-4"><PartyMark code={p.party?.code} name={p.party?.name} /></td>
              <td className="px-4">{p.constituency ?? UNKNOWN}</td>
              <td className="px-4">{p.birth_year ?? UNKNOWN}</td>
              <td className="px-4 text-muted">{p.status_text ?? UNKNOWN}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </TableScroll>
  );
}
