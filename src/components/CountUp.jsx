"use client";
// Based on React Bits "Count Up" (https://reactbits.dev/text-animations/count-up): a motion value
// animates from the old number to the new one and each frame is written straight to the DOM.
// Adapted for live prices:
//  - it starts AT the first value (no count-up from 0 when the page loads) and animates each
//    time `to` changes (every few seconds while prices refresh);
//  - it uses a fixed-duration tween instead of React Bits' spring. Their spring gets MORE damped
//    as the duration gets shorter, so lowering the duration barely made it faster;
//  - `format` turns the animated number into text, so ₹/$ symbols, Indian digit grouping,
//    +/− signs and % keep working.
import { useEffect, useLayoutEffect, useRef } from "react";
import { animate, useMotionValue } from "motion/react";

/** Animation length in seconds for every CountUp in the app. Change it here. */
export const COUNT_UP_SECONDS = 0.35;

export default function CountUp({ to, duration = COUNT_UP_SECONDS, format, className = "" }) {
  const ref = useRef(null);
  const value = useMotionValue(to ?? 0);
  const fmt = format ?? ((v) => Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(v));
  const fmtRef = useRef(fmt);
  const missing = to == null || Number.isNaN(to);
  const hadValue = useRef(!missing);

  // keep the latest formatter (currency can change)
  useLayoutEffect(() => { fmtRef.current = fmt; });

  // write every animation frame straight to the DOM (no React re-render per frame)
  useEffect(() => value.on("change", (v) => { if (ref.current) ref.current.textContent = fmtRef.current(v); }), [value]);

  // show the value before the first paint, and "—" while there is no value
  useLayoutEffect(() => {
    if (ref.current) ref.current.textContent = fmtRef.current(missing ? null : value.isAnimating() ? value.get() : to);
  }, [missing, value]); // eslint-disable-line react-hooks/exhaustive-deps

  // new value -> animate to it. The first real value (e.g. once prices load) jumps into place.
  useEffect(() => {
    if (missing) return;
    if (!hadValue.current) { hadValue.current = true; value.jump(to); return; }
    const controls = animate(value, to, { duration, ease: "easeOut" });
    return () => controls.stop();
  }, [to, missing, duration, value]);

  // like React Bits, the span's text is owned by this component (React renders it empty)
  return <span ref={ref} className={`tabular-nums ${className}`} />;
}
