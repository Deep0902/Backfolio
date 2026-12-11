export default function MarketBadge({ state }) {
  const open = state === "REGULAR";
  const label = open ? "Market open" : state === "PRE" || state === "PREPRE" ? "Pre-market"
    : state === "POST" || state === "POSTPOST" ? "After hours" : "Market closed";
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${open ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
      {label}
    </span>
  );
}
