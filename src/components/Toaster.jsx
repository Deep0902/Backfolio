"use client";
import SwipeToast from "./ui/SwipeToast";
import { dismissToast, useToasts } from "@/lib/toast";

const TYPES = {
  success: { color: "#22a94f", duration: 4000, icon: "m5 13 4 4L19 7" },
  error: { color: "#ef4444", duration: 7000, icon: "M12 7v6m0 4h.01" },
};

/** Toast stack, bottom right (above the floating bar on phones). Swipe one down to dismiss it. */
export default function Toaster() {
  const toasts = useToasts();
  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+5rem)] z-60 flex flex-col items-center sm:left-auto sm:right-6 sm:bottom-6 sm:w-89 sm:items-end">
      {toasts.map(({ id, type, title, description }) => {
        const t = TYPES[type];
        return (
          <SwipeToast key={id} inline closeButton title={title} description={description}
            duration={t.duration} fuseColor={t.color} onClose={() => dismissToast(id)}
            background="light-dark(#ffffff, #1c1c1e)" color="light-dark(#18181b, #fafafa)" className="pointer-events-auto"
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d={t.icon} /></svg>} />
        );
      })}
    </div>
  );
}
