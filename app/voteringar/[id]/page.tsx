import type { Metadata } from "next";
import Link from "next/link";
import { ballotName, PartyMark, SourceNote, TableScroll, TallyNumbers, VoteBar, VoteLegend } from "@/components/ui";
import { getBallot } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { CHOICES, choiceOf } from "@/lib/labels";

export async function generateMetadata({ params }: PageProps<"/voteringar/[id]">): Promise<Metadata> {
  const ballot = await getBallot((await params).id);
  return {
    title: ballotName(ballot),
    description: `Votering ${ballot.session}:${ballot.designation}, ${formatDate(ballot.date)}: ${ballot.yes} ja, ${ballot.no} nej, ${ballot.abstain} avstår.`,
    alternates: { canonical: `/voteringar/${ballot.id}` },
  };
}

export default async function BallotPage({ params }: PageProps<"/voteringar/[id]">) {
  const ballot = await getBallot((await params).id);
  const size = (p: (typeof ballot.parties)[number]) => p.yes + p.no + p.abstain + p.absent;
  const parties = [...ballot.parties].sort((a, b) => size(b) - size(a) || a.party_code.localeCompare(b.party_code));
  return (
    <div className="space-y-12">
      <header className="max-w-3xl space-y-3">
        <p className="text-muted">
          {ballot.session}:{ballot.designation}
          {ballot.point > 0 && ` förslagspunkt ${ballot.point}`} · {formatDate(ballot.date)}
        </p>
        <h1 className="title">{ballotName(ballot)}</h1>
        {ballot.point_title && ballot.title && <p className="text-lg text-muted">{ballot.title}</p>}
        <a href={ballot.document_url} rel="noopener" className="link inline-block">
          {ballot.point > 0 ? "Läs betänkandet hos riksdagen" : "Läs om voteringen hos riksdagen"}
        </a>
      </header>

      <section aria-labelledby="resultat" className="space-y-3">
        <h2 id="resultat" className="heading">Resultat</h2>
        <div className="panel space-y-5 p-5">
          <VoteBar tally={ballot} className="h-6" />
          <TallyNumbers tally={ballot} />
          {ballot.subject === "sakfrågan" && (
            <p className="text-sm text-muted">Ja är en röst för utskottets förslag. Nej är en röst för motförslaget, en reservation från en eller flera ledamöter i utskottet.</p>
          )}
        </div>
        {ballot.proposal && (
          <details className="panel">
            <summary className="flex min-h-11 cursor-pointer items-center px-4 font-semibold">Utskottets förslag i sin helhet</summary>
            <p className="max-w-prose whitespace-pre-line border-t border-line p-4">{ballot.proposal}</p>
          </details>
        )}
      </section>

      <section aria-labelledby="partier" className="space-y-3">
        <h2 id="partier" className="heading">Så röstade partierna</h2>
        <VoteLegend />
        <TableScroll label="Röster per parti">
          <table className="w-full min-w-160 text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Parti</th>
                <th scope="col" className="w-1/3 px-4 font-semibold">Fördelning</th>
                {CHOICES.map((c) => <th key={c.key} scope="col" className="px-4 text-right font-semibold">{c.label}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {parties.map((p) => (
                <tr key={p.party_code}>
                  <th scope="row" className="px-4 py-3 font-semibold"><PartyMark code={p.party_code} /></th>
                  <td className="px-4"><VoteBar tally={p} /></td>
                  {CHOICES.map((c) => <td key={c.key} className="px-4 text-right">{p[c.key]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
      </section>

      <section aria-labelledby="ledamoter" className="space-y-3">
        <h2 id="ledamoter" className="heading">Så röstade ledamöterna</h2>
        {CHOICES.map(({ key }) => {
          const voters = ballot.voters.filter((v) => v.choice === key);
          return (
            voters.length > 0 && (
              <details key={key} className="panel" open={voters.length <= 30}>
                <summary className="flex min-h-11 cursor-pointer items-center px-4 font-semibold">{choiceOf(key).label} ({voters.length})</summary>
                <ul className="grid gap-x-6 border-t border-line p-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                  {voters.map((v) => (
                    <li key={v.slug} className="flex min-h-8 items-center justify-between gap-3">
                      <Link href={`/ledamoter/${v.slug}`} prefetch={false} className="hover:underline">{v.last_name}, {v.first_name}</Link>
                      <span className="text-muted"><PartyMark code={v.party_code} /></span>
                    </li>
                  ))}
                </ul>
              </details>
            )
          );
        })}
      </section>
      <SourceNote source={ballot.source} label="Källa för rösterna" />
    </div>
  );
}
