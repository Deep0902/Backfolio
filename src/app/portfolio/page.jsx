import Dashboard from "@/components/Dashboard";
import { pageMeta, PAGES } from "@/lib/site";

export const metadata = pageMeta(PAGES.portfolio);

export default function PortfolioPage() {
  return <Dashboard />;
}
