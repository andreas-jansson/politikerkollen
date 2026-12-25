import type { MetadataRoute } from "next";
import { getAllCurrentMembers } from "@/lib/api";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.SITE_URL ?? "http://localhost:3001";
  const members = await getAllCurrentMembers();
  return [
    ...["", "/ledamoter", "/voteringar", "/konstaterade-fel", "/arvoden", "/metod", "/datakallor"].map((path) => ({ url: base + path })),
    ...members.map((m) => ({ url: `${base}/ledamoter/${m.slug}` })),
  ];
}
