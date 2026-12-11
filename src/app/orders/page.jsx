import OrderHistory from "@/components/OrderHistory";
import { pageMeta, PAGES } from "@/lib/site";

export const metadata = pageMeta(PAGES.orders);

export default function OrdersPage() {
  return <OrderHistory />;
}
