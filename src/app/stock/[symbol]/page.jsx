import { Suspense } from "react";
import StockView from "@/components/StockView";

// StockView reads the symbol from the URL (useParams), which is only known at request time,
// so it must sit inside <Suspense> for prerendering (cacheComponents) to work.
export default function StockPage() {
  return (
    <Suspense fallback={<p className="py-20 text-center text-gray-500">Loading…</p>}>
      <StockView />
    </Suspense>
  );
}
