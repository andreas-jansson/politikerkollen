import Form from "next/form";
import Link from "next/link";
import { BallotRow, VoteLegend } from "@/components/ui";
import { getAllCurrentMembers, getBallots, getMeta } from "@/lib/api";
import { formatNumber } from "@/lib/format";
import { partyColor } from "@/lib/labels";

export default async function Home() {
  const [meta, members, ballots] = await Promise.all([getMeta(), getAllCurrentMembers(), getBallots({ page_size: 6 })]);
  return (
    <div className="space-y-14">
      <section className="space-y-5">
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">Vad gör din riksdagsledamot?</h1>
        <p className="max-w-2xl text-lg text-muted">
          Uppdrag, röster och motioner för varje ledamot, hämtade direkt från riksdagen och Valmyndigheten.
        </p>
        <Form action="/ledamoter" role="search" className="flex max-w-2xl gap-2">
          <input type="hidden" name="status" value="alla" />
          <input type="search" name="q" aria-label="Sök ledamot på namn" placeholder="Sök på namn" maxLength={100} className="field h-12" />
          <button className="button h-12 px-6">Sök</button>
        </Form>
      </section>

      <section aria-labelledby="kammaren" className="space-y-5">
        <div>
          <h2 id="kammaren" className="heading">Kammaren just nu</h2>
          <p className="text-muted">Varje prick är en av {formatNumber(meta.current_members)} tjänstgörande ledamöter. Välj en prick för att öppna profilen.</p>
        </div>
        <ul className="panel divide-y divide-line">
          {meta.parties.map((party) => (
            <li key={party.code} className="grid gap-x-6 gap-y-2 p-4 sm:grid-cols-[13rem_1fr]">
              <Link href={`/ledamoter?parti=${encodeURIComponent(party.code)}`} className="flex items-baseline justify-between gap-3 self-center font-semibold hover:underline">
                {party.name}
                <span className="text-2xl font-bold">{party.members}</span>
              </Link>
              {/* Prickarna är en genväg för mus och pek; partilänken ger samma personer med tangentbord. */}
              <div aria-hidden className="flex flex-wrap self-center">
                {members
                  .filter((m) => m.party?.code === party.code)
                  .map((m) => (
                    <Link
                      key={m.slug}
                      href={`/ledamoter/${m.slug}`}
                      prefetch={false}
                      tabIndex={-1}
                      title={`${m.first_name} ${m.last_name}, ${m.constituency ?? "valkrets saknas"}`}
                      className="group grid size-6 place-items-center sm:size-5"
                    >
                      <span className="size-3.5 rounded-full transition-transform group-hover:scale-140 motion-reduce:transition-none" style={{ background: partyColor(party.code) }} />
                    </Link>
                  ))}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="voteringar" className="space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="voteringar" className="heading">Senaste voteringarna</h2>
          <Link href="/voteringar" className="link">Alla {formatNumber(meta.ballots)} voteringar</Link>
        </div>
        <VoteLegend />
        <ul className="panel divide-y divide-line">
          {ballots.items.map((b) => <BallotRow key={b.id} ballot={b} />)}
        </ul>
      </section>

      <section aria-labelledby="omfattning" className="space-y-3">
        <h2 id="omfattning" className="heading">Vad som finns här</h2>
        <p className="max-w-2xl text-muted">
          {formatNumber(meta.votes)} enskilda röster och {formatNumber(meta.documents)} motioner, interpellationer och frågor från riksmötena{" "}
          {[...meta.sessions].reverse().join(" och ")}. Kommun- och regionpolitiker, ekonomiska intressen och utbetalda ersättningar ingår inte ännu.
        </p>
        <p className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/metod" className="link">Så räknar vi</Link>
          <Link href="/datakallor" className="link">Källor och uppdateringar</Link>
        </p>
      </section>
    </div>
  );
}
