import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { deleteMenuItem, updateMenuItem } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const unauth = requireAdmin();
  if (unauth) return unauth;

  try {
    const body = await req.json();

    if (body?.price !== undefined) {
      const parsedPrice = Number(body.price);
      if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
        return NextResponse.json(
          { error: "Price must be a positive number." },
          { status: 400 }
        );
      }
    }

    if (typeof body?.imageUrl === "string" && body.imageUrl.length > 2_000_000) {
      return NextResponse.json(
        { error: "Image payload is too large. Please choose a smaller photo." },
        { status: 400 }
      );
    }

    const patch: Record<string, unknown> = {
      name: typeof body?.name === "string" ? body.name : undefined,
      description: typeof body?.description === "string" ? body.description : undefined,
      price: body?.price !== undefined ? Number(body.price) : undefined,
      currency: typeof body?.currency === "string" ? body.currency : undefined,
      category: typeof body?.category === "string" ? body.category : undefined,
      imageUrl: typeof body?.imageUrl === "string" ? body.imageUrl : undefined,
      dietaryTags: Array.isArray(body?.dietaryTags) ? body.dietaryTags : undefined,
      isAvailable:
        body?.isAvailable !== undefined ? Boolean(body.isAvailable) : undefined,
      isFeatured:
        body?.isFeatured !== undefined ? Boolean(body.isFeatured) : undefined,
    };

    if ("preparationTime" in body) {
      patch.preparationTime =
        body.preparationTime === null || body.preparationTime === ""
          ? undefined
          : Number(body.preparationTime);
    }
    if ("calories" in body) {
      patch.calories =
        body.calories === null || body.calories === ""
          ? undefined
          : Number(body.calories);
    }

    const updated = await updateMenuItem(params.id, patch);

    if (!updated) {
      return NextResponse.json({ error: "Menu item not found." }, { status: 404 });
    }

    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error("PATCH /api/menu/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update menu item." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const unauth = requireAdmin();
  if (unauth) return unauth;

  try {
    const deleted = await deleteMenuItem(params.id);
    if (!deleted) {
      return NextResponse.json({ error: "Menu item not found." }, { status: 404 });
    }
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/menu/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete menu item." },
      { status: 500 }
    );
  }
}
