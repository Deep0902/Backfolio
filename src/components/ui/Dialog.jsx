"use client";
// shadcn/ui Dialog, React Aria version (https://ui.shadcn.com/docs/components/aria/dialog),
// in plain JSX with this app's colours. DialogHost (one per app, in the layout) draws whatever
// openDialog() asks for - see lib/dialog.js.
import { useState } from "react";
import { Dialog as AriaDialog, Heading, Modal, ModalOverlay } from "react-aria-components";
import { closeDialog, useDialog } from "@/lib/dialog";

export const OVERLAY = "fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-150 data-entering:opacity-0 data-exiting:opacity-0 motion-reduce:transition-none";

export function Dialog({ isOpen, onOpenChange, isDismissable = true, children }) {
  return (
    // data-lenis-prevent: the page behind doesn't scroll while the dialog is open
    <ModalOverlay isOpen={isOpen} onOpenChange={onOpenChange} isDismissable={isDismissable}
      isKeyboardDismissDisabled={!isDismissable} data-lenis-prevent className={`${OVERLAY} bg-black/40 backdrop-blur-xs`}>
      <Modal className="w-full max-w-sm rounded-xl border border-gray-200 bg-white text-sm text-gray-900 shadow-xl transition duration-150 data-entering:scale-95 data-exiting:scale-95 motion-reduce:transition-none">
        <AriaDialog className="outline-none">{children}</AriaDialog>
      </Modal>
    </ModalOverlay>
  );
}

export default function DialogHost() {
  const { open, id, options } = useDialog();
  const [busy, setBusy] = useState(false);
  if (!options) return null;
  return (
    <Dialog isOpen={open} onOpenChange={(o) => !o && closeDialog()} isDismissable={!busy}>
      <DialogForm key={id} {...options} busy={busy} setBusy={setBusy} />
    </Dialog>
  );
}

function DialogForm({ title, description, confirmLabel = "OK", danger = false, input, onConfirm, busy, setBusy }) {
  const [value, setValue] = useState(input?.defaultValue ?? "");
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setError("");
    const res = await Promise.resolve(onConfirm(value.trim())).catch(() => ({ ok: false, error: "Something went wrong. Please try again." }));
    setBusy(false);
    if (res?.ok === false) setError(res.error); // stay open so it can be corrected
    else closeDialog();
  }

  const btn = "cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium disabled:cursor-default disabled:opacity-50";
  return (
    <form onSubmit={submit}>
      <div className="space-y-2 p-4">
        <Heading slot="title" className="text-base font-semibold">{title}</Heading>
        {description && <p className="whitespace-pre-line text-gray-500">{description}</p>}
        {input && (
          <label className="block pt-2 text-xs font-medium text-gray-500">{input.label}
            <input autoFocus value={value} maxLength={input.maxLength} aria-invalid={!!error}
              onFocus={(e) => e.target.select()} onChange={(e) => { setValue(e.target.value); setError(""); }}
              className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-base font-normal text-gray-900 focus:border-blue-500 focus:outline-none sm:text-sm" />
          </label>
        )}
        {error && <p role="alert" className="text-red-600">{error}</p>}
      </div>
      <div className="flex justify-end gap-2 rounded-b-xl p-3">
        {/* for a destructive action the safe button gets the focus */}
        <button type="button" autoFocus={!input} onClick={closeDialog} disabled={busy}
          className={`${btn} border border-gray-300 bg-white hover:bg-gray-100`}>Cancel</button>
        <button type="submit" disabled={busy || (input && !value.trim())}
          className={`${btn} ${danger ? "bg-red-600 text-white hover:bg-red-700" : "bg-gray-900 text-gray-50 hover:bg-gray-700"}`}>
          {busy ? "Please wait…" : confirmLabel}
        </button>
      </div>
    </form>
  );
}
