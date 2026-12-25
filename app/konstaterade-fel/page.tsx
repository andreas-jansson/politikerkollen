import type { Metadata } from "next";
import Link from "next/link";
import { Coverage, FindingRow } from "@/components/findings";
import { getFindings } from "@/lib/api";

export const metadata: Metadata = {
  title: "Konstaterade fel",
  description: "Fel och anmärkningar som riksdagen själv har slagit fast om ledamöter och ministrar, med citat och länk till dokumentet.",
  alternates: { canonical: "/konstaterade-fel" },
};

export default async function FindingsPage() {
  const { items, coverage } = await getFindings();
  return (
    <>
      <div className="band bg-flag-soft text-deep">
        <h1 className="text-5xl font-bold leading-none tracking-tight sm:text-7xl">Konstaterade fel</h1>
        <p className="mt-4 max-w-2xl text-xl">
          Här står bara det som riksdagen själv har slagit fast i ett offentligt dokument. Misstankar, rykten och brottmål finns inte med.
        </p>
      </div>
      <section aria-labelledby="fel" className="band">
        <h2 id="fel" className="heading mb-5">Senaste först</h2>
        {items.length ? (
          <ol>{items.map((f) => <FindingRow key={`${f.reference}-${f.person.slug}`} finding={f} person={f.person} />)}</ol>
        ) : (
          <p className="text-muted">Inget hittat i det som är genomsökt.</p>
        )}
        <Link href="/metod#fel" className="link">Så väljer vi vad som är med</Link>
      </section>
      <section aria-label="Omfattning" className="band on-deep bg-deep text-on-deep">
        <Coverage coverage={coverage} />
      </section>
    </>
  );
}
