import { isIndexingEnabled } from "@/lib/indexing.mjs";
import { BackToTop } from "@/components/shared/BackToTop";
import { Inter, JetBrains_Mono, Noto_Sans_Devanagari, Sora } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Toaster } from "@/components/ui/sonner";
import { GoogleTagManager } from "@next/third-parties/google";
import { SITE_URL } from "@/lib/site-url";
import {
  BRAND_COLOR,
  DEFAULT_DESCRIPTION,
  DEFAULT_KEYWORDS,
  GOOGLE_SITE_VERIFICATION,
  GTM_ID,
  SITE_NAME,
  SITE_TAGLINE,
} from "@/lib/seo";

// Two light faces, one file each (variable fonts, only the subset we need):
// Inter for Latin, Noto Sans Devanagari for Hindi. The browser picks per character, so
// a mixed Hindi + English line uses both without any extra CSS.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const notoDevanagari = Noto_Sans_Devanagari({ variable: "--font-hindi-sans", subsets: ["devanagari"], display: "swap" });

const sora = Sora({ variable: "--font-sora", subsets: ["latin"], display: "swap", preload: false });

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

// Site-wide defaults. Pages set their own title/description/canonical; the
// Open Graph / Twitter card image comes from app/opengraph-image.jsx.
export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} — ${SITE_TAGLINE}`, template: `%s | ${SITE_NAME}` },
  description: DEFAULT_DESCRIPTION,
  keywords: DEFAULT_KEYWORDS,
  applicationName: SITE_NAME,
  category: "Local directory",
  formatDetection: { telephone: false },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "hi_IN",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: DEFAULT_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: DEFAULT_DESCRIPTION,
  },
  // Every page inherits this unless it sets its own (and those only ever say noindex).
  robots: isIndexingEnabled()
    ? {
        index: true,
        follow: true,
        googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
      }
    : { index: false, follow: false, nocache: true },
  ...(GOOGLE_SITE_VERIFICATION && { verification: { google: GOOGLE_SITE_VERIFICATION } }),
};

export const viewport = {
  themeColor: BRAND_COLOR,
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="hi-IN"
      className={`${inter.variable} ${sora.variable} ${notoDevanagari.variable} ${jetbrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      {/* Only when NEXT_PUBLIC_GTM_ID is set (production); loads after hydration. */}
      {GTM_ID && <GoogleTagManager gtmId={GTM_ID} />}
      <body className="min-h-full flex flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {/* Tooltips live in the dashboard sidebar, which brings its own
              TooltipProvider — keeping it out of here keeps the public site lighter. */}
          {children}
          {/* One floating "back to top" for the whole site (public site and dashboard). */}
          <BackToTop />
          <Toaster richColors closeButton position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
