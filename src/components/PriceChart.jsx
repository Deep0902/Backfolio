"use client";
import { useEffect, useRef, useState } from "react";
import { createChart, AreaSeries } from "lightweight-charts";
import { useTheme } from "@/lib/theme";

const RANGES = ["1D", "1W", "1M", "6M", "1Y", "5Y"];
// chart colours per theme (the chart draws on a canvas, so CSS can't restyle it)
const CHART_THEME = {
  light: { bg: "#ffffff", text: "#6b7280", grid: "#f3f4f6", veil: "#ffffff99" },
  dark: { bg: "#121212", text: "#a3a3a3", grid: "#222222", veil: "#12121259" },
};

// The chart library always prints times as UTC, so shift each point to the viewer's local time.
const toLocal = (t) => t - new Date(t * 1000).getTimezoneOffset() * 60;
/** Time pill text: clock time on short ranges, date on long ones. */
function timeLabel(t, range) {
  const day = { day: "numeric", month: "short" }, clock = { hour: "2-digit", minute: "2-digit", hour12: false };
  const opts = range === "1D" ? clock : range === "1W" ? { ...day, ...clock } : { ...day, year: "numeric" };
  return new Date(t * 1000).toLocaleString("en-IN", { ...opts, timeZone: "UTC" }); // already local, see toLocal
}

export default function PriceChart({ symbol, livePrice, onRangeData, onHover }) {
  const el = useRef(null);
  const chartRef = useRef(null);
  const seriesRef = useRef(null);
  const [range, setRange] = useState("1D");
  const [points, setPoints] = useState([]);
  const [status, setStatus] = useState("loading");
  const [hover, setHover] = useState(null); // point under the cursor; on: false = fading out
  const theme = useTheme();

  // create the chart once
  useEffect(() => {
    const chart = createChart(el.current, {
      height: 320,
      grid: { vertLines: { visible: false } },
      rightPriceScale: { borderVisible: false },
      timeScale: { borderVisible: false, timeVisible: true },
      // the library's own crosshair is hidden: the hover effect below replaces it
      crosshair: { vertLine: { visible: false, labelVisible: false }, horzLine: { visible: false, labelVisible: false } },
      autoSize: true,
    });
    const series = chart.addSeries(AreaSeries, { lineWidth: 2, crosshairMarkerVisible: false });
    seriesRef.current = series;
    chartRef.current = chart;
    chart.subscribeCrosshairMove(({ time, seriesData }) => {
      const value = seriesData.get(series)?.value;
      const x = time != null ? chart.timeScale().timeToCoordinate(time) : null;
      if (value == null || x == null) return setHover((h) => (h?.on ? { ...h, on: false } : h));
      setHover({ on: true, time, value, x, y: series.priceToCoordinate(value), color: series.options().lineColor,
                 width: chart.timeScale().width(), height: el.current.clientHeight - chart.timeScale().height() });
    });
    return () => chart.remove();
  }, []);

  // re-colour when the theme changes
  useEffect(() => {
    const t = CHART_THEME[theme];
    chartRef.current?.applyOptions({ layout: { background: { color: t.bg }, textColor: t.text },
                                     grid: { horzLines: { color: t.grid } } });
  }, [theme]);

  // load data for the selected range
  useEffect(() => {
    const ctrl = new AbortController();
    setStatus("loading");
    setHover(null);
    fetch(`/api/chart?symbol=${encodeURIComponent(symbol)}&range=${range}`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((j) => {
        const pts = (j.points || []).map((p) => ({ ...p, time: toLocal(p.time) }));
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
                                     bottomColor: up ? "rgba(22,163,74,0)" : "rgba(220,38,38,0)" });
    seriesRef.current.setData(points);
    chartRef.current.timeScale().fitContent();
  }, [points]); // eslint-disable-line react-hooks/exhaustive-deps

  // keep the last point of the 1D chart moving with the live price
  useEffect(() => {
    if (range !== "1D" || !livePrice || !points.length || !seriesRef.current) return;
    const last = points.at(-1);
    seriesRef.current.update({ time: last.time, value: livePrice });
  }, [livePrice, range, points]);

  // tell the page the price under the cursor (null when not hovering), so its heading can show it
  const hoverPrice = hover?.on ? hover.value : null;
  useEffect(() => { onHover?.(hoverPrice); }, [hoverPrice, onHover]);

  const fade = `transition-opacity duration-200 ${hover?.on ? "opacity-100" : "opacity-0"}`;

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
        {/* hover effect (after React Bits' Activity Ribbon): the line keeps its colour up to the
            cursor and turns gray after it, with a dot on the line and the time below */}
        {hover && status === "ok" && <>
          {/* the veil fades by itself: inside a fading parent, backdrop-grayscale stops working */}
          <div aria-hidden className={`pointer-events-none absolute top-0 z-10 backdrop-grayscale ${fade}`}
            style={{ left: hover.x, width: Math.max(0, hover.width - hover.x), height: hover.height, backgroundColor: CHART_THEME[theme].veil }} />
          <div aria-hidden className={`pointer-events-none absolute inset-0 z-10 overflow-hidden ${fade}`}>
            <div className="absolute w-px -translate-x-1/2"
              style={{ left: hover.x, top: hover.y, height: Math.max(0, hover.height - hover.y), backgroundImage: `linear-gradient(${hover.color}, transparent)` }} />
            <div className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ left: hover.x, top: hover.y, backgroundColor: hover.color, boxShadow: `0 0 0 5px ${hover.color}40` }} />
            <div className="absolute bottom-0.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-gray-900 px-2 py-0.5 text-xs font-medium text-gray-50"
              style={{ left: `clamp(3.5rem, ${hover.x}px, calc(100% - 3.5rem))` }}>
              {timeLabel(hover.time, range)}
            </div>
          </div>
        </>}
        {status !== "ok" && (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-gray-400">
            {status === "loading" ? "Loading chart…" : "No chart data"}
          </div>
        )}
      </div>
    </div>
  );
}
