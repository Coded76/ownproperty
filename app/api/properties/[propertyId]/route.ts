import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { deleteProperty, getPropertyByIdOrSlug, updateProperty } from "@/lib/server/database";
import { requireAdminFromRequest } from "@/lib/server/auth";

const updateSchema = z
  .object({
    title: z.string().trim().min(2).optional(),
    city: z.string().trim().min(2).optional(),
    country: z.string().trim().min(2).optional(),
    zipcode: z.string().trim().optional(),
    region: z.enum(["US", "Abroad"]).optional(),
    type: z.enum(["Apartment", "Villa", "Townhouse", "Penthouse"]).optional(),
    bedrooms: z.number().int().min(0).optional(),
    bathrooms: z.number().int().min(0).optional(),
    areaSqft: z.number().int().min(1).optional(),
    priceUsd: z.number().int().min(1).optional(),
    image: z.string().url().optional(),
    status: z.enum(["Available", "Empty", "Sold"]).optional(),
    featured: z.boolean().optional(),
    description: z.string().trim().min(10).optional(),
    amenities: z.array(z.string().trim().min(1)).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided.",
  });

interface RouteContext {
  params: Promise<{ propertyId: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { propertyId } = await context.params;
    const property = await getPropertyByIdOrSlug(propertyId);

    if (!property) {
      return NextResponse.json({ error: "Property not found." }, { status: 404 });
    }

    return NextResponse.json({ data: property });
  } catch {
    return NextResponse.json({ error: "Failed to fetch property." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const auth = requireAdminFromRequest(request);
    if (auth.error) {
      return auth.error;
    }

    const { propertyId } = await context.params;
    const payload = await request.json();
    const parsed = updateSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid property updates." },
        { status: 400 }
      );
    }

    const property = await updateProperty(propertyId, parsed.data);
    if (!property) {
      return NextResponse.json({ error: "Property not found." }, { status: 404 });
    }

    return NextResponse.json({ data: property });
  } catch {
    return NextResponse.json({ error: "Failed to update property." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const auth = requireAdminFromRequest(request);
    if (auth.error) {
      return auth.error;
    }

    const { propertyId } = await context.params;
    const removed = await deleteProperty(propertyId);

    if (!removed) {
      return NextResponse.json({ error: "Property not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete property." }, { status: 500 });
  }
}
