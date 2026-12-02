import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { updateOrder } from "@/lib/db";
import { OrderStatus } from "@/types";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const unauth = requireAdmin();
  if (unauth) return unauth;

  try {
    const id = Number(params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid order ID." }, { status: 400 });
    }

    const body = await req.json();
    const updated = await updateOrder(id, {
      status: typeof body?.status === "string" ? (body.status as OrderStatus) : undefined,
      isRead: body?.isRead !== undefined ? Boolean(body.isRead) : undefined,
    });

    if (!updated) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ order: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update order.";
    console.error("PATCH /api/orders/[id] error:", err);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
