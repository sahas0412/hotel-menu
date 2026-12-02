import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createOrder, getOrders, markAllOrdersRead } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const unauth = requireAdmin();
  if (unauth) return unauth;

  try {
    const orders = await getOrders();
    const unreadCount = orders.filter((o) => !o.isRead).length;
    return NextResponse.json({ orders, unreadCount });
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json(
      { error: "Failed to load orders." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const tableNumber =
      typeof body?.tableNumber === "string" ? body.tableNumber.trim() : "";
    const guestNotes =
      typeof body?.guestNotes === "string" ? body.guestNotes : "";
    const items = Array.isArray(body?.items) ? body.items : [];

    if (items.length === 0) {
      return NextResponse.json(
        { error: "Please add at least one item before placing an order." },
        { status: 400 }
      );
    }

    const order = await createOrder({
      tableNumber,
      guestNotes,
      items: items.map((entry: { id?: string; quantity?: number }) => ({
        id: String(entry?.id ?? ""),
        quantity: Number(entry?.quantity ?? 0),
      })),
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to place order.";
    console.error("POST /api/orders error:", err);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH() {
  const unauth = requireAdmin();
  if (unauth) return unauth;

  try {
    await markAllOrdersRead();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("PATCH /api/orders error:", err);
    return NextResponse.json(
      { error: "Failed to mark orders as read." },
      { status: 500 }
    );
  }
}
