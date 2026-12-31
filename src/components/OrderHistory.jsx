"use client";
import Link from "next/link";
import GuestWelcome from "./GuestWelcome";
import PortfolioSwitcher from "./PortfolioSwitcher";
import { useState } from "react";
import { usePortfolioState, editOrder, deleteOrder } from "@/lib/store";
import { dateTime, money } from "@/lib/format";
import { openDialog } from "@/lib/dialog";
import { toast } from "@/lib/toast";

export default function OrderHistory() {
  const state = usePortfolioState();
  const { orders } = state;
  const [filter, setFilter] = useState("ALL");
  const [text, setText] = useState("");
  const [editing, setEditing] = useState(null); // { id, value, qty }
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [sort, setSort] = useState({ key: "date", direction: "desc" }); // newest first

  // "YYYY-MM-DDTHH:mm" in the browser's local time, for <input type="datetime-local">
  const toLocalInput = (ts) => {
    const d = new Date(ts);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  };

  function remove(o) {
    setMsg(null);
    openDialog({
      title: "Delete this order?",
      description: `${o.side} ${o.qty} × ${o.symbol} on ${dateTime(o.timestamp)}.\nProfit and loss will be recalculated without it.`,
      confirmLabel: "Delete",
      danger: true,
      onConfirm: async () => {
        const res = await deleteOrder(o.id);
        if (res.ok) toast("Order deleted", `${o.side} ${o.qty} × ${o.symbol}. P&L recalculated.`);
        return res;
      },
    });
  }

  async function save(o) {
    setBusy(true);
    setMsg(null);
    const res = await editOrder(o.id, editing.value, editing.qty);
    setBusy(false);
    if (res.ok) {
      setEditing(null);
      setMsg({
        ok: true,
        text:
          `${o.symbol} ${o.side} updated: ${editing.qty} shares on ${dateTime(new Date(editing.value))}. ` +
          `Price ${money(res.oldPrice, o.currency)} → ${money(res.price, o.currency)} ` +
          `(market price at ${dateTime(res.priceTime)}). P&L recalculated.`,
      });
    } else {
      setMsg({ ok: false, text: res.error });
    }
  }
  const query = text.trim().toLowerCase();
  const list = orders.filter(
    (o) =>
      (filter === "ALL" || o.side === filter) &&
      (!query ||
        o.symbol.toLowerCase().includes(query) ||
        (o.name || "").toLowerCase().includes(query)),
  );

  // click a column header to sort, click again to flip (same as the Holdings table)
  function toggleSort(key) {
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === "asc" ? "desc" : "asc",
    }));
  }
  const sortValues = {
    date: (o) => o.timestamp,
    stock: (o) => o.symbol,
    side: (o) => o.side,
    qty: (o) => o.qty,
    price: (o) => o.price,
    value: (o) => o.value,
  };
  const sortedList = [...list].sort((a, b) => {
    const av = sortValues[sort.key](a);
    const bv = sortValues[sort.key](b);
    if (av == null && bv == null) return 0;
    if (av == null) return 1;
    if (bv == null) return -1;
    const comparison = typeof av === "string" ? av.localeCompare(bv) : av - bv;
    return sort.direction === "asc" ? comparison : -comparison;
  });

  function exportCsv() {
    const head =
      "Date & time,Timestamp (ISO),Symbol,Name,Side,Quantity,Price,Value,Currency,Order ID";
    const lines = orders.map((o) =>
      [
        dateTime(o.timestamp),
        new Date(o.timestamp).toISOString(),
        o.symbol,
        `"${(o.name || "").replace(/"/g, '""')}"`,
        o.side,
        o.qty,
        o.price,
        o.value,
        o.currency,
        o.id,
      ].join(","),
    );
    const blob = new Blob([[head, ...lines].join("\n")], { type: "text/csv" });
    const a = Object.assign(document.createElement("a"), {
      href: URL.createObjectURL(blob),
      download: `orders_${new Date().toISOString().slice(0, 10)}.csv`,
    });
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div className="space-y-4">
      <GuestWelcome
        page="orders"
        color="#3b82f6"
        show={state.guest && !state.loading}
        icon="🧾"
        title="Your order history"
        intro="Every buy and sell you make is listed here."
        points={[
          ["🔎", "Filter by stock, or show only buys or sells."],
          [
            "✏️",
            "Edit an order's date, time or quantity. It's re-priced at the real market price.",
          ],
          ["🗑️", "Delete an order. Your profit and loss update automatically."],
          ["⬇️", "Export everything to a CSV file for Excel."],
        ]}
      />
      <PortfolioSwitcher />
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-xl font-semibold">Order history</h1>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Search by stock name or symbol"
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
        />
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-md border border-gray-300 px-2 py-1.5 text-sm"
        >
          <option value="ALL">All</option>
          <option value="BUY">Buys</option>
          <option value="SELL">Sells</option>
        </select>
        <button
          onClick={exportCsv}
          disabled={!orders.length}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50 disabled:opacity-40"
        >
          Export CSV
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-blue-100 bg-blue-50/60 px-3 py-2 text-sm">
        <a
          href="https://numerate-stocks.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-blue-500 hover:text-blue-700 hover:underline"
          aria-label="Open Numerate profit calculator in a new tab"
        >
          <span className="text-blue-500">
            <span className="font-medium">
              Planning your next trade? Check profit, tax and future value with
              Numerate ↗
            </span>
          </span>
          {/* Open calculator <span aria-hidden="true"></span> */}
        </a>
      </div>

      {msg && (
        <p
          className={`rounded-md px-3 py-2 text-sm ${msg.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}
        >
          {msg.text}
        </p>
      )}
      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        {list.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-gray-500">
            No orders yet.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs text-gray-500">
              <tr>
                {[
                  ["date", "Date & time"],
                  ["stock", "Stock"],
                  ["side", "Side"],
                  ["qty", "Qty"],
                  ["price", "Price"],
                  ["value", "Value"],
                ].map(([key, label]) => (
                  <th
                    key={key}
                    onClick={() => toggleSort(key)}
                    aria-sort={sort.key === key ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}
                    className="cursor-pointer px-4 py-2 font-medium hover:bg-gray-100"
                  >
                    {label}
                    {sort.key === key && <span className="ml-1">{sort.direction === "asc" ? "▲" : "▼"}</span>}
                  </th>
                ))}
                <th className="px-4 py-2 font-medium" />
              </tr>
            </thead>
            <tbody>
              {sortedList.map((o) => (
                <tr key={o.id} className="border-t border-gray-100">
                  <td className="whitespace-nowrap px-4 py-2 text-gray-600">
                    {editing?.id === o.id ? (
                      <input
                        type="datetime-local"
                        value={editing.value}
                        max={toLocalInput(Date.now())}
                        onChange={(e) =>
                          setEditing({ ...editing, value: e.target.value })
                        }
                        className="rounded border border-gray-300 px-2 py-1 text-sm"
                      />
                    ) : (
                      <>
                        {dateTime(o.timestamp)}
                        {o.edited && (
                          <span
                            className="ml-1 rounded bg-amber-100 px-1 text-[10px] text-amber-700"
                            title={
                              o.priceTime
                                ? `Price verified at ${dateTime(o.priceTime)}`
                                : ""
                            }
                          >
                            edited
                          </span>
                        )}
                      </>
                    )}
                  </td>
                  <td className="px-4 py-2">
                    <Link
                      href={`/stock/${encodeURIComponent(o.symbol)}`}
                      className="font-medium text-blue-600 hover:underline"
                    >
                      {o.symbol}
                    </Link>
                  </td>
                  <td className="px-4 py-2">
                    <span
                      className={`rounded px-2 py-0.5 text-xs font-semibold ${o.side === "BUY" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                    >
                      {o.side}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    {editing?.id === o.id ? (
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={editing.qty}
                        onChange={(e) =>
                          setEditing({ ...editing, qty: e.target.value })
                        }
                        className="w-20 rounded border border-gray-300 px-2 py-1 text-sm"
                      />
                    ) : (
                      o.qty
                    )}
                  </td>
                  <td className="px-4 py-2">{money(o.price, o.currency)}</td>
                  <td className="px-4 py-2">{money(o.value, o.currency)}</td>
                  <td className="whitespace-nowrap px-4 py-2 text-right">
                    {editing?.id === o.id ? (
                      <>
                        <button
                          onClick={() => save(o)}
                          disabled={
                            busy ||
                            !editing.value ||
                            !(Number(editing.qty) >= 1)
                          }
                          className="mr-2 rounded bg-blue-600 px-2 py-1 text-xs font-medium text-white disabled:opacity-50"
                        >
                          {busy ? "Checking price…" : "Save"}
                        </button>
                        <button
                          onClick={() => setEditing(null)}
                          disabled={busy}
                          className="text-xs text-gray-500"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => {
                          setMsg(null);
                          setEditing({
                            id: o.id,
                            value: toLocalInput(o.timestamp),
                            qty: o.qty,
                          });
                        }}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        Edit
                      </button>
                    )}
                    {editing?.id !== o.id && (
                      <button
                        onClick={() => remove(o)}
                        className="ml-3 text-xs text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <p className="text-xs text-gray-400">
        {orders.length} orders total.{" "}
        {state.guest ? "Saved in this browser." : "Saved in your account."}
      </p>
    </div>
  );
}
