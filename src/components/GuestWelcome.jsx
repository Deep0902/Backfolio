"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Dialog as AriaDialog, Heading, Modal, ModalOverlay } from "react-aria-components";
import { OVERLAY } from "./ui/Dialog";
import SpotlightCard from "./ui/SpotlightCard";
import { useTheme } from "@/lib/theme";

// loaded only when the pop-up is shown (it's a big WebGL shader)
const LaserFlow = dynamic(() => import("./ui/LaserFlow"), { ssr: false });

// Pages already welcomed during this page load. Kept in memory only (not localStorage or
// sessionStorage), so moving between pages shows each pop-up once, and a refresh shows it again.
const seen = new Set();

/** Welcome pop-up for guests: a spotlight card with a laser beam landing on it.
 *  `page` is a key ("portfolio" | "orders"), `color` the colour of the beam and the spotlight. */
export default function GuestWelcome({ page, show, icon, title, intro, points, color = "#22c55e" }) {
  const [open, setOpen] = useState(false);
  const cardRef = useRef(null);
  const theme = useTheme();
  // the shader is scaled down on narrow screens, so the light needs more reach to get round the card
  const phone = open && window.innerWidth < 640;

  useEffect(() => {
    if (show && !seen.has(page)) { seen.add(page); setOpen(true); }
  }, [show, page]);

  return (
    <ModalOverlay isOpen={open} onOpenChange={setOpen} isDismissable data-lenis-prevent
      className={`${OVERLAY} overflow-hidden bg-gray-50/90 backdrop-blur-sm`}>
      <LaserFlow className="absolute! inset-0" surfaceRef={cardRef} beamPosition={0.5} color={color} theme={theme}
        intensity={0.8} flare={1} spread={phone ? 2.4 : 1.4} spill={phone ? 1.2 : 0.8} />
      <Modal className="relative w-full max-w-2xl transition duration-300 data-entering:translate-y-2 motion-reduce:transition-none">
        <div ref={cardRef} className="rounded-3xl">
          <SpotlightCard theme={theme} spotlightColor={color} intensity={theme === "dark" ? 0.3 : 0.6} borderGlow={1} ambient
            className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-6! text-gray-900 sm:p-8!">
            <AriaDialog className="outline-none">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-2xl" aria-hidden>{icon}</div>
              <Heading slot="title" className="text-lg font-semibold">{title}</Heading>
              <p className="mt-1 text-sm text-gray-600">{intro}</p>
              <ul className="mt-5 grid gap-x-8 gap-y-3 text-sm text-gray-700 sm:grid-cols-2">
                {points.map(([emoji, text]) => (
                  <li key={text} className="flex gap-2"><span aria-hidden>{emoji}</span><span>{text}</span></li>
                ))}
              </ul>
              <button autoFocus onClick={() => setOpen(false)}
                className="mt-6 w-full cursor-pointer rounded-lg bg-gray-900 py-2 text-sm font-semibold text-gray-50 hover:bg-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400">
                OK, got it
              </button>
            </AriaDialog>
          </SpotlightCard>
        </div>
      </Modal>
    </ModalOverlay>
  );
}
