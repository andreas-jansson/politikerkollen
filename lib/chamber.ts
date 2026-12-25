import type { MemberAbsence } from "./api";

export const CHAMBER = { width: 1000, height: 510, rows: 9 };

/** Platser i en halvcirkel, från vänster till höger. Jämnt fördelade, så ingen plats hamnar på en annan. */
export function chamberSeats(count: number): { x: number; y: number }[] {
  const radii = Array.from({ length: CHAMBER.rows }, (_, i) => 215 + i * 33);
  const sum = radii.reduce((a, b) => a + b, 0);
  const sizes = radii.map((r) => Math.floor((count * r) / sum));
  for (let i = CHAMBER.rows - 1, left = count - sizes.reduce((a, b) => a + b, 0); left > 0; i--, left--) sizes[i]++;
  return radii
    .flatMap((r, row) =>
      Array.from({ length: sizes[row] }, (_, k) => {
        const turn = sizes[row] > 1 ? k / (sizes[row] - 1) : 0.5;
        const angle = Math.PI * (1 - turn);
        // Avrundat så att servern och webbläsaren skriver exakt samma siffror.
        return { turn, r, x: Math.round(5000 + 10 * r * Math.cos(angle)) / 10, y: Math.round(4930 - 10 * r * Math.sin(angle)) / 10 };
      }),
    )
    .sort((a, b) => a.turn - b.turn || a.r - b.r)
    .map(({ x, y }) => ({ x, y }));
}

/** Ordningen i kammaren: valkrets och sedan den bokstavsordning API:et ger. */
export function bySeat(members: MemberAbsence[]): MemberAbsence[] {
  const key = (m: MemberAbsence) => m.constituency ?? "\uffff";
  return [...members].sort((a, b) => key(a).localeCompare(key(b), "sv"));
}

export type Level = "high" | "normal" | "unknown";
export const levelOf = (share: number | null, limit: number): Level =>
  share === null ? "unknown" : share > limit ? "high" : "normal";

type Compared = MemberAbsence & { share: number };

/** Högst frånvaro först. De som inte kan jämföras är inte med. */
export function ranked(members: MemberAbsence[]): Compared[] {
  return members.filter((m): m is Compared => m.share !== null).sort((a, b) => b.share - a.share);
}

/** Den med högst frånvaro i varje parti. Partilösa har inget parti att jämföras i. */
export function highestPerParty(members: MemberAbsence[]): Compared[] {
  const seen = new Set<string>();
  return ranked(members).filter((m) => {
    if (!m.party_code || m.party_code === "-" || seen.has(m.party_code)) return false;
    seen.add(m.party_code);
    return true;
  });
}

/** Alla sökord måste finnas i namnet. */
export function matchName<T extends { first_name: string; last_name: string }>(people: T[], query: string): T[] {
  const words = query.toLocaleLowerCase("sv").split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return people.filter((p) => {
    const name = `${p.first_name} ${p.last_name}`.toLocaleLowerCase("sv");
    return words.every((w) => name.includes(w));
  });
}
