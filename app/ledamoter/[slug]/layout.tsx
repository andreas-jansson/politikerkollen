import { Tabs } from "@/components/tabs";
import { PartyMark, Portrait } from "@/components/ui";
import { getPerson } from "@/lib/api";
import { formatNumber } from "@/lib/format";

export default async function ProfileLayout({ children, params }: LayoutProps<"/ledamoter/[slug]">) {
  const { slug } = await params;
  const person = await getPerson(slug);
  const documents = Object.values(person.documents).reduce((a, b) => a + b, 0);
  const facts = [person.constituency, person.birth_year && `född ${person.birth_year}`].filter(Boolean).join(", ");
  return (
    <div className="space-y-8">
      <div className="flex items-start gap-5">
        <Portrait person={person} size={112} />
        <div className="space-y-1.5">
          <h1 className="title">{person.first_name} {person.last_name}</h1>
          <p className="text-lg"><PartyMark code={person.party?.code} name={person.party?.name} /></p>
          <p className="text-muted">{facts || "Valkrets och födelseår saknas"}</p>
          <p className="text-muted">{person.status_text ?? (person.is_current ? "Riksdagsledamot" : "Inte tjänstgörande")}</p>
        </div>
      </div>
      <Tabs
        label={`${person.first_name} ${person.last_name}`}
        items={[
          { href: `/ledamoter/${slug}`, label: "Översikt" },
          { href: `/ledamoter/${slug}/voteringar`, label: `Voteringar (${formatNumber(person.votes.total)})` },
          { href: `/ledamoter/${slug}/dokument`, label: `Motioner och frågor (${formatNumber(documents)})` },
        ]}
      />
      {children}
    </div>
  );
}
