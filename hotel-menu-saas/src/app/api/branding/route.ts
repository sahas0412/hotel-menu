import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getBranding, updateBranding } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const branding = await getBranding();
    return NextResponse.json({ branding });
  } catch (err) {
    console.error("GET /api/branding error:", err);
    return NextResponse.json(
      { error: "Failed to load hotel branding." },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  const unauth = requireAdmin();
  if (unauth) return unauth;

  try {
    const body = await req.json();
    if (typeof body?.logoUrl === "string" && body.logoUrl.length > 2_000_000) {
      return NextResponse.json(
        { error: "Logo payload is too large." },
        { status: 400 }
      );
    }

    const branding = await updateBranding({
      hotelName: typeof body?.hotelName === "string" ? body.hotelName : undefined,
      logoUrl: typeof body?.logoUrl === "string" ? body.logoUrl : undefined,
      tagline: typeof body?.tagline === "string" ? body.tagline : undefined,
      primaryColor: typeof body?.primaryColor === "string" ? body.primaryColor : undefined,
      accentColor: typeof body?.accentColor === "string" ? body.accentColor : undefined,
      currency: typeof body?.currency === "string" ? body.currency : undefined,
      tablePrefix: typeof body?.tablePrefix === "string" ? body.tablePrefix : undefined,
    });

    return NextResponse.json({ branding });
  } catch (err) {
    console.error("PUT /api/branding error:", err);
    return NextResponse.json(
      { error: "Failed to save branding settings." },
      { status: 500 }
    );
  }
}
