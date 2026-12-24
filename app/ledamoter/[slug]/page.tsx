import type { Metadata } from "next";
import Link from "next/link";
import { PaySection } from "@/components/pay";
import { Empty, PartyMark, SourceNote, TallyNumbers, VoteBar } from "@/components/ui";
import { getPerson, type Assignment, type Election, type PersonDetail } from "@/lib/api";
import { formatDate, formatNumber, formatPeriod, formatShare } from "@/lib/format";
import { assignmentName } from "@/lib/assignment";
import { DOCUMENT_TYPES } from "@/lib/labels";

export async function generateMetadata({ params }: PageProps<"/ledamoter/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPerson(slug);
  const name = `${p.first_name} ${p.last_name}`;
  return {
    title: p.party ? `${name} (${p.party.code})` : name,
    description: `Uppdrag, röster, arvode och motioner för ${name}${p.party ? `, ${p.party.name}` : ""}. Med länkar till riksdagens källor.`,
    alternates: { canonical: `/ledamoter/${slug}` },
  };
}

export default async function Profile({ params }: PageProps<"/ledamoter/[slug]">) {
  const { slug } = await params;
  const person = await getPerson(slug);
  const current = person.assignments.filter((a) => a.is_current);
  const past = person.assignments.filter((a) => !a.is_current);
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
      <div className="min-w-0 space-y-12">
        <Votes slug={slug} votes={person.votes} />
        <PaySection pay={person.pay} />
        <section aria-labelledby="uppdrag" className="space-y-3">
          <h2 id="uppdrag" className="heading">Uppdrag nu</h2>
          {current.length ? <AssignmentList items={current} /> : <Empty>Riksdagen har inga pågående uppdrag registrerade.</Empty>}
          {past.length > 0 && (
            <details className="panel">
              <summary className="flex min-h-11 cursor-pointer items-center px-4 font-semibold">Tidigare uppdrag ({past.length})</summary>
              <AssignmentList items={past} plain />
            </details>
          )}
        </section>
        {person.biography.length > 0 && (
          <section aria-labelledby="bakgrund" className="space-y-3">
            <h2 id="bakgrund" className="heading">Bakgrund enligt riksdagen</h2>
            <dl className="panel divide-y divide-line">
              {person.biography.map((b) => (
                <div key={b.section} className="p-4">
                  <dt className="font-semibold">{b.section}</dt>
                  <dd className="max-w-prose whitespace-pre-line text-muted">{b.text}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
        <SourceNote source={person.source} label="Källa för uppdrag och bakgrund" />
      </div>

      <aside className="space-y-8">
        <Elections elections={person.elections} />
        <section aria-labelledby="inlamnat" className="space-y-2">
          <h2 id="inlamnat" className="heading">Inlämnat</h2>
          <ul className="panel divide-y divide-line">
            {(["mot", "ip", "fr"] as const).map((type) => (
              <li key={type}>
                <Link href={`/ledamoter/${slug}/dokument?typ=${type}`} className="flex min-h-11 items-center justify-between px-4 hover:underline">
                  {DOCUMENT_TYPES[type].many}
                  <strong>{formatNumber(person.documents[type])}</strong>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="saknas" className="space-y-2">
          <h2 id="saknas" className="heading">Inte insamlat ännu</h2>
          <p className="text-sm text-muted">
            Ekonomiska intressen, bolagsuppdrag, utbetalda ersättningar och granskningar. Att de saknas här säger inget om personen.
          </p>
        </section>
      </aside>
    </div>
  );
}

function Votes({ slug, votes }: { slug: string; votes: PersonDetail["votes"] }) {
  if (!votes.total) {
    return (
      <section aria-labelledby="roster" className="space-y-3">
        <h2 id="roster" className="heading">Röster</h2>
        <Empty>Personen har inga registrerade röster i de riksmöten som är insamlade.</Empty>
      </section>
    );
  }
  const present = votes.total - votes.absent;
  return (
    <section aria-labelledby="roster" className="space-y-3">
      <div>
        <h2 id="roster" className="heading">Röster</h2>
        <p className="text-muted">
          {formatNumber(votes.total)} voteringar, {formatDate(votes.first_date)} – {formatDate(votes.last_date)}
        </p>
      </div>
      <div className="panel space-y-5 p-5">
        <VoteBar tally={votes} className="h-6" />
        <TallyNumbers tally={votes} />
        <dl className="grid gap-5 border-t border-line pt-5 sm:grid-cols-2">
          <div>
            <dt className="font-semibold">Deltog i {formatShare(present, votes.total)} av voteringarna</dt>
            <dd className="text-sm text-muted">Riksdagen anger inte varför någon är frånvarande. Det kan vara kvittning, resor i tjänsten, sjukdom eller annat.</dd>
          </div>
          <div>
            <dt className="font-semibold">
              Röstade annorlunda än partiets majoritet i {formatNumber(votes.differed_from_party)} av {formatNumber(votes.compared_with_party)} voteringar
            </dt>
            <dd className="text-sm">
              {votes.differed_from_party > 0 ? (
                <Link href={`/ledamoter/${slug}/voteringar?avvek=1`} className="link">Visa dem</Link>
              ) : (
                <Link href="/metod#partilinje" className="link">Så räknar vi</Link>
              )}
            </dd>
          </div>
        </dl>
      </div>
      <Link href={`/ledamoter/${slug}/voteringar`} className="link">Alla röster</Link>
    </section>
  );
}

function AssignmentList({ items, plain }: { items: Assignment[]; plain?: boolean }) {
  return (
    <ul className={`divide-y divide-line ${plain ? "border-t border-line" : "panel"}`}>
      {items.map((a) => (
        <li key={a.id} className="flex flex-wrap items-baseline justify-between gap-x-6 px-4 py-3">
          <span>
            <strong>{a.role}</strong>, {assignmentName(a)}
            {a.status?.startsWith("Ledig") && " (ledig)"}
          </span>
          <span className="text-sm text-muted">{formatPeriod(a.start_date, a.end_date, a.is_current)}</span>
        </li>
      ))}
    </ul>
  );
}

function Elections({ elections }: { elections: Election[] }) {
  return (
    <section aria-labelledby="val" className="space-y-2">
      <h2 id="val" className="heading">Valet 2026</h2>
      {elections.length === 0 && (
        <p className="text-sm text-muted">
          Ingen säker koppling till Valmyndighetens lista över invalda. Det gäller bland annat ersättare. <Link href="/metod#identitet" className="link">Så kopplar vi</Link>
        </p>
      )}
      {elections.map((e) => (
        <div key={`${e.election_date}-${e.constituency}`} className="space-y-2">
          <div className="panel space-y-3 p-4">
            <p>Invald för <PartyMark code={e.party_code} /> i {e.constituency}</p>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-muted">Personröster</dt>
                <dd className="text-xl font-bold">{formatNumber(e.personal_votes)}</dd>
              </div>
              <div>
                <dt className="text-muted">Av partiets röster</dt>
                <dd className="text-xl font-bold">{e.personal_vote_share === null ? "Uppgift saknas" : formatShare(e.personal_vote_share, 1)}</dd>
              </div>
            </dl>
            <p className="text-sm text-muted">{e.elected_on_personal_votes ? "Invald på personröster." : "Invald via listordningen."}</p>
            {e.appointed_date && <p className="text-sm text-muted">Utsedd {formatDate(e.appointed_date)} som efterträdare.</p>}
            {e.resigned_date && <p className="text-sm text-muted">Lämnade mandatet {formatDate(e.resigned_date)}.</p>}
          </div>
          <SourceNote source={e.source} />
        </div>
      ))}
    </section>
  );
}
