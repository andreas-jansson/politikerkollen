import type { Metadata } from "next";
import Link from "next/link";
import { Empty, Pagination } from "@/components/ui";
import { getPerson, getPersonDocuments, type DocumentType } from "@/lib/api";
import { formatDate, formatNumber } from "@/lib/format";
import { DOCUMENT_TYPES } from "@/lib/labels";
import { one, pageNumber, withQuery } from "@/lib/url";

export async function generateMetadata({ params }: PageProps<"/ledamoter/[slug]/dokument">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPerson(slug);
  return {
    title: `Motioner och frågor av ${p.first_name} ${p.last_name}`,
    alternates: { canonical: `/ledamoter/${slug}/dokument` },
  };
}

export default async function PersonDocuments({ params, searchParams }: PageProps<"/ledamoter/[slug]/dokument">) {
  const [{ slug }, search] = await Promise.all([params, searchParams]);
  const type = one(search, "typ");
  const page = pageNumber(search);
  const [person, result] = await Promise.all([getPerson(slug), getPersonDocuments(slug, { type, page })]);
  const path = `/ledamoter/${slug}/dokument`;
  const types: (DocumentType | undefined)[] = [undefined, "mot", "ip", "fr"];
  return (
    <div className="space-y-5">
      <h2 className="sr-only">Motioner och frågor</h2>
      <nav aria-label="Dokumenttyp" className="flex flex-wrap gap-2">
        {types.map((t) => (
          <Link
            key={t ?? "alla"}
            href={withQuery(path, { typ: t })}
            aria-current={type === t ? "true" : undefined}
            className={`flex h-11 items-center rounded-md border px-4 text-sm font-semibold ${type === t ? "border-accent bg-accent text-accent-ink" : "border-line bg-surface"}`}
          >
            {t ? `${DOCUMENT_TYPES[t].many} (${formatNumber(person.documents[t])})` : "Alla"}
          </Link>
        ))}
      </nav>
      <p className="text-sm text-muted">Undertecknade dokument. En motion kan ha flera undertecknare och räknas då för var och en.</p>
      {result.items.length === 0 ? (
        <Empty>Inga dokument i de riksmöten som är insamlade.</Empty>
      ) : (
        <ul className="panel divide-y divide-line">
          {result.items.map((d) => (
            <li key={d.external_id} className="p-4">
              <a href={d.source_url} rel="noopener" className="font-semibold hover:underline">{d.title}</a>
              <p className="text-sm text-muted">
                {[d.subtype ?? DOCUMENT_TYPES[d.type].one, `${d.session}:${d.designation ?? "nummer saknas"}`, d.subtitle, formatDate(d.date)].filter(Boolean).join(" · ")}
              </p>
            </li>
          ))}
        </ul>
      )}
      <Pagination path={path} query={{ typ: type }} page={page} pageSize={result.page_size} total={result.total} />
      <p className="text-sm text-muted">Källa: Sveriges riksdag. Titlarna länkar till originaldokumenten.</p>
    </div>
  );
}
