export default function MarketBadge({ state }) {
  const open = state === "REGULAR";
  const label = open ? "Market open" : state === "PRE" || state === "PREPRE" ? "Pre-market"
    : state === "POST" || state === "POSTPOST" ? "After hours" : "Market closed";
  return (
    <span className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs leading-4 font-medium ${open ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
      {label}
    </span>
  );
}
