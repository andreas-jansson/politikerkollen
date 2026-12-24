import type { Choice, DocumentType } from "./api";

export const CHOICES: { key: Choice; label: string; color: string }[] = [
  { key: "yes", label: "Ja", color: "var(--vote-yes)" },
  { key: "no", label: "Nej", color: "var(--vote-no)" },
  { key: "abstain", label: "Avstår", color: "var(--vote-abstain)" },
  { key: "absent", label: "Frånvarande", color: "var(--vote-absent)" },
];
export const choiceOf = (key: Choice) => CHOICES.find((c) => c.key === key)!;

export const DOCUMENT_TYPES: Record<DocumentType, { one: string; many: string }> = {
  mot: { one: "Motion", many: "Motioner" },
  ip: { one: "Interpellation", many: "Interpellationer" },
  fr: { one: "Skriftlig fråga", many: "Skriftliga frågor" },
};

const PARTY_COLORS: Record<string, string> = {
  S: "#d4213d",
  M: "#4a9fd8",
  SD: "#d9a400",
  C: "#17804a",
  V: "#9c1220",
  KD: "#3558a8",
  MP: "#6aa82e",
  L: "#1b6fc0",
};
export const partyColor = (code: string | null | undefined) => PARTY_COLORS[code ?? ""] ?? "#7a8288";
