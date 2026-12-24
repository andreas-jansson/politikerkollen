import { describe, expect, it } from "vitest";
import { assignmentName } from "./assignment";
import { formatDate, formatKronor, formatPercent, formatPeriod, formatShare, UNKNOWN } from "./format";
import { many, pageNumber, pageWindow, withQuery } from "./url";

describe("saknade uppgifter visas som okända", () => {
  it("datum och andelar", () => {
    expect(formatDate(null)).toBe(UNKNOWN);
    expect(formatShare(0, 0)).toBe(UNKNOWN);
    expect(formatShare(0, 10)).toMatch(/^0\s%$/);
  });
  it("belopp", () => {
    expect(formatKronor(null)).toBe(UNKNOWN);
    expect(formatKronor(81400)).toMatch(/^81\s400\skr$/);
    expect(formatPercent(27.5)).toMatch(/^27,5\s%$/);
  });
  it("perioder", () => {
    expect(formatPeriod(null, null, false)).toBe("okänt datum – okänt datum");
    expect(formatPeriod("2026-09-28", "2030-09-23", true)).toBe("sedan 28 sep. 2026");
  });
});

describe("ersättare", () => {
  const seat = { category: "kammaruppdrag", organ_code: "kam" };
  it("skiljer på den som ersätter och den som ersätts", () => {
    const names = "Test Person 2026-09-28 - 2026-12-04, Test Person 2026-12-04 - 2030-09-23";
    expect(assignmentName({ ...seat, status: "Ledig", organ_name: names })).toBe("ersätts av Test Person");
    expect(assignmentName({ ...seat, status: "Ersättare", organ_name: "Test Person" })).toBe("ersätter Test Person");
    expect(assignmentName({ ...seat, status: "Tjänstgörande", organ_name: null })).toBe("Riksdagens kammare");
    expect(assignmentName({ category: "talmansuppdrag", organ_code: "kam", status: null, organ_name: null })).toBe("Riksdagens kammare");
  });
});

describe("adresser", () => {
  it("utelämnar tomma värden och upprepar listor", () => {
    expect(withQuery("/a", { q: "", x: null, z: false })).toBe("/a");
    expect(withQuery("/a", { parti: ["S", "M"], q: "å&b" })).toBe("/a?parti=S&parti=M&q=%C3%A5%26b");
  });
  it("tål skräp i adressfältet", () => {
    expect([undefined, "0", "-1", "x", "1.5", "3"].map((sida) => pageNumber({ sida }))).toEqual([1, 1, 1, 1, 1, 3]);
    expect(many({ parti: ["S", ""] }, "parti")).toEqual(["S"]);
  });
  it("visar rätt sidnummer", () => {
    expect(pageWindow(1, 1)).toEqual([1]);
    expect(pageWindow(3, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(pageWindow(10, 20)).toEqual([1, null, 9, 10, 11, null, 20]);
  });
});
