import type { Metadata, Viewport } from "next";
import { Host_Grotesk } from "next/font/google";
import "./globals.css";
import { academicTimeline, personalInfo } from "@/data/portfolio";

const hostGrotesk = Host_Grotesk({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-host",
  display: "swap",
});

const SITE_URL = "https://mpartogi.me";
const title = `${personalInfo.name} — ${personalInfo.role}`;
// Mirrors site.hero.intro and site.hero.status; kept under ~160 characters for search snippets.
const description =
  "Informatics Engineering student at ITS building web platforms for hundreds of thousands of students and AI tools. Open to software engineering, AI and data roles.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description,
    url: "/",
    siteName: personalInfo.name,
    locale: "en_US",
    type: "website",
  },
  twitter: { card: "summary_large_image", title, description },
};

// Structured data (schema.org Person) so search engines know who the site is about.
const school = {
  "@type": "CollegeOrUniversity",
  name: academicTimeline[0].institution.replace(/\s*\(ITS\)$/, ""),
  alternateName: "ITS",
};
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: personalInfo.name,
  url: `${SITE_URL}/`,
  jobTitle: "Software Engineer",
  email: `mailto:${personalInfo.email}`,
  affiliation: school,
  alumniOf: school,
  sameAs: Object.values(personalInfo.socials),
};

export const viewport: Viewport = { themeColor: "#f1f3f6" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // data-intro drives the hero load sequence (see Hero.tsx / globals.css).
    <html lang="en" className={hostGrotesk.variable} data-intro="wait" suppressHydrationWarning>
      <body>
        <noscript>
          <style>{`[data-intro] .intro-photo,[data-intro] .intro-header{opacity:1!important;transform:none!important}[data-intro] .intro-line>span,[data-intro] .split-letter{transform:none!important}`}</style>
        </noscript>
        <a
          href="#main"
          className="sr-only z-[100] rounded-full bg-fg px-4 py-3 text-sm text-paper focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <script
          type="application/ld+json"
          // "<" is escaped so the JSON can never close the script tag early.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
        />
        {children}
      </body>
    </html>
  );
}
