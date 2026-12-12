import { Suspense } from "react";
import { connection } from "next/server";
import StockView from "@/components/StockView";

export async function generateMetadata({ params }) {
  const { symbol } = await params;
  return { title: decodeURIComponent(symbol).toUpperCase() };
}

async function DynamicMarker() {
  await connection();
  return null;
}

// StockView reads the symbol from the URL (useParams), which is only known at request time,
// so it must sit inside <Suspense> for prerendering (cacheComponents) to work.
export default function StockPage() {
  return (
    <>
      <Suspense fallback={<p className="py-20 text-center text-gray-500">Loading…</p>}>
        <StockView />
      </Suspense>
      <Suspense fallback={null}>
        <DynamicMarker />
      </Suspense>
    </>
  );
}
