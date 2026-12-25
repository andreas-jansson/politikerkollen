import type { Metadata } from "next";
import Link from "next/link";
import { FindingRow } from "@/components/findings";
import { PaySection } from "@/components/pay";
import { Empty, PartyMark, SourceNote, TallyNumbers, VoteBar } from "@/components/ui";
import { getAbsence, getPerson, getSources, type Absence, type Assignment, type Election, type PersonDetail } from "@/lib/api";
import { levelOf } from "@/lib/chamber";
import { formatDate, formatKronor, formatNumber, formatPeriod, formatRounded, formatShare } from "@/lib/format";
import { assignmentName } from "@/lib/assignment";
import { DOCUMENT_TYPES } from "@/lib/labels";

export async function generateMetadata({ params }: PageProps<"/ledamoter/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPerson(slug);
  const name = `${p.first_name} ${p.last_name}`;
  return {
    title: p.party ? `${name} (${p.party.code})` : name,
    description: `Frånvaro, uppdrag, röster, arvode och motioner för ${name}${p.party ? `, ${p.party.name}` : ""}. Med länkar till riksdagens källor.`,
    alternates: { canonical: `/ledamoter/${slug}` },
  };
}

export default async function Profile({ params }: PageProps<"/ledamoter/[slug]">) {
  const { slug } = await params;
  const [person, absence, sources] = await Promise.all([getPerson(slug), getAbsence(), getSources()]);
  const current = person.assignments.filter((a) => a.is_current);
  const past = person.assignments.filter((a) => !a.is_current);
  const fetched = (dataset: string) => {
    const dates = sources.datasets.filter((d) => d.dataset.startsWith(dataset)).map((d) => d.last_success_at);
    return dates.filter((d) => d !== null).sort().at(-1) ?? null;
  };
  const checked = [
    ["Voteringar", fetched("voteringar")],
    ["Uppdrag", fetched(person.is_current ? "ledamöter" : "lediga")],
    ["Arvodesregler", fetched("arvodesregler")],
    ["Kammarens protokoll", fetched("kammarens protokoll")],
    ["Konstitutionsutskottets granskning av ministrar", fetched("konstitutionsutskottets granskning")],
    ["Riksdagens ekonomiska register", null],
    ["Kommuner, domstolar och Justitieombudsmannen", null],
  ];
  return (
    <>
      <AbsenceBand person={person} absence={absence} />

      <div className="band grid gap-x-16 gap-y-10 md:grid-cols-2">
        <section aria-labelledby="sidouppdrag" className="space-y-4">
          <h2 id="sidouppdrag" className="heading">Sidouppdrag och bolag</h2>
          <div className="rounded-lg border-2 border-dashed border-seat-line p-6">
            <strong className="text-xl">Inte hämtat ännu</strong>
            <p className="mt-1.5">
              Uppgifterna finns i riksdagens ekonomiska register, som inte är publicerat på nätet. Att de saknas här säger inget om personen.
            </p>
          </div>
        </section>
        <section aria-labelledby="riksdagen">
          <h2 id="riksdagen" className="heading">I riksdagen</h2>
          {person.pay?.status === "paid" ? (
            <>
              <p className="text-5xl font-bold leading-tight tracking-tight">{formatKronor(person.pay.total)}</p>
              <p className="mb-5 text-muted">i månaden före skatt enligt rollerna. <a href="#arvode" className="link">Så är det räknat</a></p>
            </>
          ) : (
            <p className="mb-5 mt-2 text-muted">Arvodet kan inte räknas ut. <a href="#arvode" className="link">Därför</a></p>
          )}
          <dl>
            <Fact label="Röstade som partiets majoritet">{formatShare(person.votes.compared_with_party - person.votes.differed_from_party, person.votes.compared_with_party)}</Fact>
            {(["mot", "ip", "fr"] as const).map((type) => (
              <Fact key={type} label={DOCUMENT_TYPES[type].many}>
                <Link href={`/ledamoter/${slug}/dokument?typ=${type}`} className="link">{formatNumber(person.documents[type])}</Link>
              </Fact>
            ))}
          </dl>
        </section>
      </div>

      {person.findings.length > 0 && (
        <section aria-labelledby="fel" className="band bg-flag-soft text-deep">
          <h2 id="fel" className="heading mb-4 scroll-mt-6">Konstaterade fel</h2>
          <ol>{person.findings.map((f) => <FindingRow key={f.reference} finding={f} />)}</ol>
        </section>
      )}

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
        <aside>
          <Elections elections={person.elections} />
        </aside>
      </div>

      <section aria-labelledby="kontrollerat" className="space-y-4">
        <h2 id="kontrollerat" className="heading">Det här har vi hämtat</h2>
        <ul className="grid gap-x-12 md:grid-cols-2">
          {checked.map(([name, day]) => (
            <li key={name} className="flex justify-between gap-4 border-t border-line py-3.5">
              <span>{name}</span>
              <strong className="text-right">{day ? formatDate(day) : "Inte hämtat ännu"}</strong>
            </li>
          ))}
        </ul>
        <p className="max-w-prose">
          {person.findings.length === 0 && fetched("kammarens protokoll") && fetched("konstitutionsutskottets granskning") && (
            <>Inga <Link href="/konstaterade-fel" className="link">konstaterade fel</Link> hittades i protokollen och granskningen. </>
          )}
          Det vi inte har hämtat är okänt. Det räknas varken för eller emot personen.
        </p>
      </section>
    </>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-t border-line py-3">
      <dt>{label}</dt>
      <dd className="font-bold">{children}</dd>
    </div>
  );
}

function AbsenceBand({ person, absence }: { person: PersonDetail; absence: Absence }) {
  const { total, absent } = person.votes;
  const votes = <Link href={`/ledamoter/${person.slug}/voteringar?rost=absent`} className="underline underline-offset-4">Se voteringarna</Link>;
  if (total < absence.min_votes) {
    return (
      <section aria-labelledby="franvaro" className="band space-y-2 bg-track">
        <h2 id="franvaro" className="text-3xl font-bold tracking-tight">{total ? "För få voteringar för att jämföra" : "Inga voteringar att visa"}</h2>
        <p className="max-w-prose">
          {total
            ? `Missade ${formatNumber(absent)} av ${formatNumber(total)}. Vi jämför frånvaro först när någon har haft minst ${absence.min_votes} voteringar.`
            : "Personen har inga registrerade röster i de riksmöten som är hämtade."}
        </p>
      </section>
    );
  }
  const share = absent / total;
  const high = levelOf(share, absence.high_share) === "high";
  return (
    <section aria-labelledby="franvaro" className={`band flex flex-wrap items-center gap-x-14 gap-y-7 ${high ? "bg-flag text-deep" : "bg-track"}`}>
      <div className="flex min-w-0 flex-[2_1_26rem] flex-wrap items-center gap-x-8 gap-y-4">
        <strong className="whitespace-nowrap text-[clamp(5.5rem,13vw,10rem)] font-bold leading-[0.85] tracking-tighter">{formatRounded(share)}</strong>
        <div className="min-w-0 flex-[1_1_15rem] space-y-2">
          <h2 id="franvaro" className="text-3xl font-bold leading-tight tracking-tight">av voteringarna missades</h2>
          <p>
            {formatNumber(absent)} av {formatNumber(total)}. {absent > 0 && <>Vi vet inte varför. Sjukdom, ledighet och kvittning räknas också som frånvaro. {votes}</>}
          </p>
        </div>
      </div>
      <div className="min-w-0 flex-[1_1_18rem] space-y-3.5">
        <Bar label={person.first_name} share={share} high={high} />
        {absence.average !== null && <Bar label="Snittet i riksdagen" share={absence.average} high={high} average />}
      </div>
    </section>
  );
}

function Bar({ label, share, high, average }: { label: string; share: number; high: boolean; average?: boolean }) {
  return (
    <div>
      <div className="flex justify-between gap-3"><span>{label}</span><strong>{formatRounded(share)}</strong></div>
      <div aria-hidden className={`mt-1 h-3.5 ${high ? "bg-flag-track" : "bg-surface"}`}>
        <div className={`h-full ${average ? "bg-seat" : high ? "bg-deep" : "bg-accent"}`} style={{ width: `${share * 100}%` }} />
      </div>
    </div>
  );
}

function Votes({ slug, votes }: { slug: string; votes: PersonDetail["votes"] }) {
  if (!votes.total) return null;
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
        <p className="border-t border-line pt-5">
          Röstade annorlunda än partiets majoritet i {formatNumber(votes.differed_from_party)} av {formatNumber(votes.compared_with_party)} voteringar.{" "}
          {votes.differed_from_party > 0 ? (
            <Link href={`/ledamoter/${slug}/voteringar?avvek=1`} className="link">Visa dem</Link>
          ) : (
            <Link href="/metod#partilinje" className="link">Så räknar vi</Link>
          )}
        </p>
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
