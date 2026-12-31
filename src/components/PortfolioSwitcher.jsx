"use client";
import { useState } from "react";
import GlideSelect from "./ui/GlideSelect";
import SoftButton from "./ui/SoftButton";
import { usePortfolioState, createPortfolio, switchPortfolio, renamePortfolio, deletePortfolio } from "@/lib/store";
import { openDialog } from "@/lib/dialog";
import { toast } from "@/lib/toast";

// Pick the active portfolio (holdings, orders and new trades all use it), and create / rename /
// delete portfolios. `compact` shows just the dropdown (used in the trade panel).
export default function PortfolioSwitcher({ compact = false }) {
  const { portfolios, activePortfolio, loading } = usePortfolioState();
  const [busy, setBusy] = useState(false);
  const active = portfolios.find((p) => p.id === activePortfolio);

  async function change(id) {
    setBusy(true);
    const res = await switchPortfolio(id);
    setBusy(false);
    if (!res.ok) toast.error("Couldn't switch portfolio", res.error);
  }
  // runs an action from a dialog: a toast when it worked, otherwise the dialog shows the error
  async function run(action, title, description) {
    const res = await action;
    if (res.ok) toast(title, description);
    return res;
  }
  const create = () => openDialog({
    title: "New portfolio",
    description: "It starts empty and becomes the active portfolio.",
    confirmLabel: "Create",
    input: { label: "Name", defaultValue: `Portfolio ${portfolios.length + 1}`, maxLength: 40 },
    onConfirm: (name) => run(createPortfolio(name), "Portfolio created", `You're now using "${name}".`),
  });
  const rename = () => openDialog({
    title: "Rename portfolio",
    confirmLabel: "Rename",
    input: { label: "Name", defaultValue: active?.name, maxLength: 40 },
    onConfirm: (name) => name === active?.name ? undefined
      : run(renamePortfolio(activePortfolio, name), "Portfolio renamed", `"${active?.name}" is now "${name}".`),
  });
  const remove = () => openDialog({
    title: `Delete "${active?.name}"?`,
    description: "All its holdings and orders will be deleted. This can't be undone.",
    confirmLabel: "Delete", danger: true,
    onConfirm: () => run(deletePortfolio(activePortfolio), "Portfolio deleted", `"${active?.name}" and its orders are gone.`),
  });

  return (
    <div className="flex flex-wrap items-center gap-1.5 text-sm sm:gap-2">
      <GlideSelect options={portfolios.map((p) => ({ value: p.id, label: p.name }))} value={activePortfolio}
        onChange={change} disabled={loading || busy} ariaLabel="Portfolio" size="sm" radius={8} menuWidth={208}
        accentColor="#10b981" surfaceColor="light-dark(#ffffff, #1c1c1f)" highlightColor="light-dark(#ececef, #303033)"
        textColor="var(--color-gray-900)" className="max-w-52" />
      {!compact && (
        <>
          <SoftButton onClick={create} disabled={busy}>+ New</SoftButton>
          <SoftButton onClick={rename} disabled={busy}>Rename</SoftButton>
          <SoftButton onClick={remove} disabled={busy || portfolios.length === 1}
            title={portfolios.length === 1 ? "You need at least one portfolio" : "Delete this portfolio"}>Delete</SoftButton>
        </>
      )}
    </div>
  );
}
