import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createMenuItem, getMenuItems } from "@/lib/db";
import { FALLBACK_FOOD_IMAGE } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const items = await getMenuItems();
    return NextResponse.json({ items });
  } catch (err) {
    console.error("GET /api/menu error:", err);
    return NextResponse.json(
      { error: "Failed to load menu items." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const unauth = requireAdmin();
  if (unauth) return unauth;

  try {
    const body = await req.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const category = typeof body?.category === "string" ? body.category.trim() : "";
    const price = Number(body?.price);

    if (!name || !category || !Number.isFinite(price) || price <= 0) {
      return NextResponse.json(
        { error: "Valid name, category, and positive price are required." },
        { status: 400 }
      );
    }

    const imageUrl =
      typeof body?.imageUrl === "string" && body.imageUrl.trim().length > 0
        ? body.imageUrl.trim()
        : FALLBACK_FOOD_IMAGE;

    if (imageUrl.length > 2_000_000) {
      return NextResponse.json(
        { error: "Image payload is too large. Please choose a smaller photo." },
        { status: 400 }
      );
    }

    const item = await createMenuItem({
      name,
      description: typeof body?.description === "string" ? body.description : "",
      price,
      currency: typeof body?.currency === "string" ? body.currency : "USD",
      category,
      imageUrl,
      dietaryTags: Array.isArray(body?.dietaryTags) ? body.dietaryTags : [],
      isAvailable: body?.isAvailable !== undefined ? Boolean(body.isAvailable) : true,
      isFeatured: body?.isFeatured !== undefined ? Boolean(body.isFeatured) : false,
      preparationTime:
        body?.preparationTime !== undefined && body.preparationTime !== ""
          ? Number(body.preparationTime)
          : undefined,
      calories:
        body?.calories !== undefined && body.calories !== ""
          ? Number(body.calories)
          : undefined,
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    console.error("POST /api/menu error:", err);
    return NextResponse.json(
      { error: "Failed to create menu item." },
      { status: 500 }
    );
  }
}
