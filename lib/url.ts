export type Query = Record<string, string | number | boolean | string[] | undefined | null>;
export type SearchParams = Record<string, string | string[] | undefined>;

/** Tomma värden utelämnas, så att adresser hålls korta och kan delas. */
export function withQuery(path: string, query: Query): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item !== undefined && item !== null && item !== "" && item !== false) params.append(key, String(item));
    }
  }
  const text = params.toString();
  return text ? `${path}?${text}` : path;
}

export function one(params: SearchParams, key: string): string | undefined {
  const value = params[key];
  return (Array.isArray(value) ? value[0] : value) || undefined;
}

export function many(params: SearchParams, key: string): string[] {
  const value = params[key];
  return (Array.isArray(value) ? value : [value]).filter((v): v is string => Boolean(v));
}

export function pageNumber(params: SearchParams): number {
  const value = Number(one(params, "sida") ?? 1);
  return Number.isInteger(value) && value > 0 ? value : 1;
}

/** Sidnummer att visa; null är ett hopp. */
export function pageWindow(current: number, last: number): (number | null)[] {
  const wanted = [1, current - 1, current, current + 1, last].filter((p) => p >= 1 && p <= last);
  const pages = [...new Set(wanted)].sort((a, b) => a - b);
  return pages.flatMap((p, i) => {
    const gap = i ? p - pages[i - 1] : 1;
    return gap === 1 ? [p] : gap === 2 ? [p - 1, p] : [null, p];
  });
}
