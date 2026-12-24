import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-xl space-y-4">
      <h1 className="title">Sidan finns inte</h1>
      <p className="text-lg text-muted">Adressen kan vara felskriven, eller ett filter ha ett ogiltigt värde.</p>
      <Link href="/ledamoter" className="button">Sök bland ledamöterna</Link>
    </div>
  );
}
