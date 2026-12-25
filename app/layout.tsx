import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const schibsted = Schibsted_Grotesk({ variable: "--font-schibsted", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3001"),
  title: { default: "Politikerkollen – hur sköter sig riksdagens ledamöter?", template: "%s – Politikerkollen" },
  description:
    "Se frånvaro vid voteringar, konstaterade fel, arvode och uppdrag för riksdagens ledamöter, med länk till källan för varje uppgift.",
  openGraph: { siteName: "Politikerkollen", locale: "sv_SE", type: "website" },
};

const NAV = [
  { href: "/ledamoter", label: "Ledamöter" },
  { href: "/voteringar", label: "Voteringar" },
  { href: "/konstaterade-fel", label: "Konstaterade fel" },
  { href: "/arvoden", label: "Arvoden" },
  { href: "/metod", label: "Metod" },
  { href: "/datakallor", label: "Datakällor" },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="sv" className={`${schibsted.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <a href="#innehall" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-10 focus:bg-surface focus:p-3">
          Hoppa till innehållet
        </a>
        <header className="on-deep bg-deep text-on-deep">
          <div className="shell flex flex-wrap items-center justify-between gap-x-6 py-2">
            <Link href="/" className="flex h-11 items-center text-lg font-bold tracking-tight">
              Politikerkollen
            </Link>
            <nav aria-label="Huvudmeny" className="-mx-2 flex flex-wrap">
              {NAV.map((item) => (
                <Link key={item.href} href={item.href} className="flex h-11 items-center px-2 text-sm font-semibold underline-offset-4 hover:underline sm:px-3">
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main id="innehall" className="flex-1">
          {children}
        </main>
        <footer className="on-deep bg-deep text-deep-muted">
          <div className="shell space-y-1 py-6 text-sm">
            <p>Källor: Sveriges riksdag och Valmyndigheten. Foto: Sveriges riksdag.</p>
            <p>Politikerkollen är fristående. Varken riksdagen eller någon myndighet står bakom tjänsten.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
