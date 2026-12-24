import type { Assignment } from "./api";

type Named = Pick<Assignment, "category" | "status" | "organ_name" | "organ_code">;

/**
 * För uppdrag i kammaren innehåller fältet en person i stället för ett organ. Är ledamoten ledig är
 * det den som går in som ersättare, annars den som ersätts. Namnen kan följas av datumintervall.
 */
export function assignmentName({ category, status, organ_name, organ_code }: Named): string {
  if (category !== "kammaruppdrag") return organ_name ?? (organ_code === "kam" ? "Riksdagens kammare" : organ_code);
  const names = (organ_name ?? "")
    .replace(/\s*\d{4}-\d{2}-\d{2}(\s*[-–]\s*(\d{4}-\d{2}-\d{2})?)?/g, "")
    .split(",")
    .map((n) => n.trim())
    .filter(Boolean);
  if (!names.length) return "Riksdagens kammare";
  return `${status?.startsWith("Ledig") ? "ersätts av" : "ersätter"} ${[...new Set(names)].join(", ")}`;
}
