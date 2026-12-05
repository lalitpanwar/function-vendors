// Every dashboard page (staff + professional) is private — never index it,
// even if a URL leaks. The area layouts below add the actual shell.
export const metadata = {
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }) {
  return children;
}
