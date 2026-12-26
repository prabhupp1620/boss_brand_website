import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { ThemeScript } from "@/components/theme/theme-script";
import { SiteHeader } from "@/components/layout/site-header";
import { getCompany } from "@/data/company";
import { getNavigation } from "@/data/navigation";
import { getSiteSettings } from "@/data/catalog";
import { getSession } from "@/lib/session";
import { SiteFooter } from "@/components/layout/site-footer";
import { WhatsappFloat } from "@/components/layout/whatsapp-float";
import "./globals.css";

/* Variable fonts only — one file each, no weight-by-weight requests. */
/* Spec §6: Plus Jakarta Sans for headings, Inter for body. */
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

const SITE_URL = "https://bossworks.ai";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
  metadataBase: new URL(SITE_URL),
  title: {
    default: settings.siteTitleDefault ?? "BossBrand",
    template: settings.siteTitleTemplate ?? "%s | BOSS",
  },
  description: settings.siteDescription ?? undefined,
  keywords: settings.siteKeywords,
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "BossBrand",
    title: settings.ogTitle ?? undefined,
    description: settings.ogDescription ?? undefined,
  },
  twitter: {
    card: "summary_large_image",
    title: settings.twitterTitle ?? undefined,
    description: settings.twitterDescription ?? undefined,
  },
  robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  /* Single value — the site is light by default regardless of OS setting,
     so keying this to prefers-color-scheme would mismatch the page. */
  themeColor: "#ffffff",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Chrome shared by every page: contact details, the menus, and who is
  // signed in. `getSession` reads an httpOnly cookie, which opts the layout
  // into dynamic rendering — unavoidable for a header that greets you by
  // name, and the page bodies keep their own caching.
  const [company, navigation, account] = await Promise.all([
    getCompany(),
    getNavigation(),
    getSession(),
  ]);

  return (
    <html
      lang="en"
      /* Server-rendered default; ThemeScript only overrides it if the visitor
         has explicitly opted into dark. */
      data-theme="light"
      /* Active palette; the switcher at /dev/palettes overrides via storage. */
      data-palette="design-1"
      /* Next 16 no longer overrides scroll-behavior during route transitions
         unless this attribute is present. */
      data-scroll-behavior="smooth"
      /* ThemeScript sets data-theme before hydration. */
      suppressHydrationWarning
      className={`${jakarta.variable} ${inter.variable} ${jetbrains.variable} h-full`}
    >
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-full flex-col">
        <SiteHeader company={company} nav={navigation.primary} account={account} />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        {/* Outside <main> so it is not announced as page content, and last in
            the DOM so it is the final stop in the tab order rather than an
            interruption between the nav and the page. */}
        <WhatsappFloat />
      </body>
    </html>
  );
}
