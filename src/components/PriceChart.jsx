"use client";
import { useEffect, useRef, useState } from "react";
import { createChart, AreaSeries } from "lightweight-charts";

const RANGES = ["1D", "1W", "1M", "6M", "1Y", "5Y"];

export default function PriceChart({ symbol, livePrice, onRangeData }) {
  const el = useRef(null);
  const chartRef = useRef(null);
  const seriesRef = useRef(null);
  const [range, setRange] = useState("1D");
  const [points, setPoints] = useState([]);
  const [status, setStatus] = useState("loading");

  // create the chart once
  useEffect(() => {
    const chart = createChart(el.current, {
      height: 320,
      layout: { background: { color: "#ffffff" }, textColor: "#6b7280" },
      grid: { vertLines: { visible: false }, horzLines: { color: "#f3f4f6" } },
      rightPriceScale: { borderVisible: false },
      timeScale: { borderVisible: false, timeVisible: true },
      autoSize: true,
    });
    seriesRef.current = chart.addSeries(AreaSeries, { lineWidth: 2 });
    chartRef.current = chart;
    return () => chart.remove();
  }, []);

  // load data for the selected range
  useEffect(() => {
    const ctrl = new AbortController();
    setStatus("loading");
    fetch(`/api/chart?symbol=${encodeURIComponent(symbol)}&range=${range}`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((j) => {
        const pts = j.points || [];
        setPoints(pts);
        setStatus(pts.length ? "ok" : "empty");
        // tell the page where the selected period started, so it can show the % move
        onRangeData?.({ range, startPrice: pts[0]?.value ?? null });
      })
      .catch((e) => e.name !== "AbortError" && setStatus("empty"));
    return () => ctrl.abort();
  }, [symbol, range]);

  // draw; green if up over the range, red if down
  useEffect(() => {
    if (!seriesRef.current) return;
    const up = points.length < 2 || (livePrice ?? points.at(-1).value) >= points[0].value;
    const c = up ? "#16a34a" : "#dc2626";
    seriesRef.current.applyOptions({ lineColor: c, topColor: up ? "rgba(22,163,74,0.25)" : "rgba(220,38,38,0.25)",
                                     bottomColor: "rgba(255,255,255,0)" });
    seriesRef.current.setData(points);
    chartRef.current.timeScale().fitContent();
  }, [points]); // eslint-disable-line react-hooks/exhaustive-deps

  // keep the last point of the 1D chart moving with the live price
  useEffect(() => {
    if (range !== "1D" || !livePrice || !points.length || !seriesRef.current) return;
    const last = points.at(-1);
    seriesRef.current.update({ time: last.time, value: livePrice });
  }, [livePrice, range, points]);

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="mb-2 flex gap-1">
        {RANGES.map((r) => (
          <button key={r} onClick={() => setRange(r)}
            className={`rounded px-2.5 py-1 text-xs font-medium ${r === range ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}>
            {r}
          </button>
        ))}
      </div>
      <div className="relative">
        <div ref={el} className="h-80 w-full" />
        {status !== "ok" && (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-gray-400">
            {status === "loading" ? "Loading chart…" : "No chart data"}
          </div>
        )}
      </div>
    </div>
  );
}
