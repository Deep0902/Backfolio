"use client";
// Opens the app's dialog from anywhere (replaces the browser's confirm() and prompt()):
//   openDialog({ title, description, confirmLabel, danger, input: { label, defaultValue, maxLength }, onConfirm })
// onConfirm(text) may be async. Return { ok: false, error } to keep the dialog open and show the error.
import { useSyncExternalStore } from "react";

const CLOSED = { open: false, id: 0, options: null };
let current = CLOSED;
const listeners = new Set();
const set = (next) => { current = next; listeners.forEach((l) => l()); };
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };

export const openDialog = (options) => set({ open: true, id: current.id + 1, options });
// options stay, so the text doesn't vanish during the closing animation
export const closeDialog = () => set({ ...current, open: false });
export const useDialog = () => useSyncExternalStore(subscribe, () => current, () => CLOSED);
