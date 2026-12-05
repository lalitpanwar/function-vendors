// Auth pages have no theme toggle and always render on the light palette,
// regardless of the signed-out visitor's site-wide theme preference.
// Pure CSS (.force-light, scoped in globals.css) — this deliberately does
// not touch <html>'s class/style; it just makes them not matter here.
// Login pages have nothing to rank for — keep them out of search results.
export const metadata = {
  robots: { index: false, follow: true },
};

export default function AuthLayout({ children }) {
  return <div className="force-light">{children}</div>;
}
