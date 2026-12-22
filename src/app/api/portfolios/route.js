import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { currentUser } from "@/lib/session";
import { getAccount } from "@/lib/portfolio";

const cleanName = (n) => String(n || "").trim().slice(0, 40);

async function auth() {
  const userId = await currentUser();
  return userId ? { userId, acc: await getAccount(userId), users: (await getDb()).collection("users") } : null;
}
const unauth = () => NextResponse.json({ error: "Not signed in" }, { status: 401 });

// POST /api/portfolios { name } -> creates a portfolio and makes it active
export async function POST(request) {
  const a = await auth(); if (!a) return unauth();
  const name = cleanName((await request.json().catch(() => ({}))).name) || `Portfolio ${a.acc.portfolios.length + 1}`;
  if (a.acc.portfolios.some((p) => p.name.toLowerCase() === name.toLowerCase()))
    return NextResponse.json({ error: "A portfolio with this name already exists." }, { status: 400 });
  const p = { id: crypto.randomUUID(), name };
  await a.users.updateOne({ userId: a.userId }, { $push: { portfolios: p }, $set: { activePortfolio: p.id } });
  return NextResponse.json({ portfolio: p });
}

// PATCH /api/portfolios { id, active?: true, name? } -> switch to it and/or rename it
export async function PATCH(request) {
  const a = await auth(); if (!a) return unauth();
  const { id, active, name } = await request.json().catch(() => ({}));
  if (!a.acc.portfolios.some((p) => p.id === id)) return NextResponse.json({ error: "Portfolio not found." }, { status: 404 });
  const set = {};
  if (active) set.activePortfolio = id;
  if (name !== undefined) {
    const n = cleanName(name);
    if (!n) return NextResponse.json({ error: "Name can't be empty." }, { status: 400 });
    if (a.acc.portfolios.some((p) => p.id !== id && p.name.toLowerCase() === n.toLowerCase()))
      return NextResponse.json({ error: "A portfolio with this name already exists." }, { status: 400 });
    set.portfolios = a.acc.portfolios.map((p) => (p.id === id ? { ...p, name: n } : p));
  }
  await a.users.updateOne({ userId: a.userId }, { $set: set });
  return NextResponse.json({ ok: true });
}

// DELETE /api/portfolios { id } -> deletes the portfolio and its orders (not the last one)
export async function DELETE(request) {
  const a = await auth(); if (!a) return unauth();
  const { id } = await request.json().catch(() => ({}));
  if (!a.acc.portfolios.some((p) => p.id === id)) return NextResponse.json({ error: "Portfolio not found." }, { status: 404 });
  if (a.acc.portfolios.length === 1) return NextResponse.json({ error: "You need at least one portfolio." }, { status: 400 });
  const portfolios = a.acc.portfolios.filter((p) => p.id !== id);
  const activePortfolio = a.acc.activePortfolio === id ? portfolios[0].id : a.acc.activePortfolio;
  await (await getDb()).collection("orders").deleteMany({ userId: a.userId, portfolioId: id });
  await a.users.updateOne({ userId: a.userId }, { $set: { portfolios, activePortfolio }, $pull: { limits: { portfolioId: id } } });
  return NextResponse.json({ ok: true });
}
