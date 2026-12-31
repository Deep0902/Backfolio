"use client";
// Shows a toast from anywhere: toast("Order placed", "Bought 5 × TCS.NS") or toast.error("…").
// Drawn by components/Toaster.jsx.
import { useSyncExternalStore } from "react";

const MAX = 3; // older ones make room for new ones
const NONE = [];
let toasts = NONE;
let nextId = 1;
const listeners = new Set();
const set = (next) => { toasts = next; listeners.forEach((l) => l()); };
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };
const add = (type, title, description) => set([...toasts, { id: nextId++, type, title, description }].slice(-MAX));

export const toast = (title, description) => add("success", title, description);
toast.error = (title, description) => add("error", title, description);
export const dismissToast = (id) => set(toasts.filter((t) => t.id !== id));
export const useToasts = () => useSyncExternalStore(subscribe, () => toasts, () => NONE);
