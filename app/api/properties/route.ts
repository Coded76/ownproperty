import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createProperty, listProperties } from "@/lib/server/database";
import { requireAdminFromRequest } from "@/lib/server/auth";

const propertySchema = z.object({
  title: z.string().trim().min(2),
  city: z.string().trim().min(2),
  country: z.string().trim().min(2),
  zipcode: z.string().trim().optional(),
  region: z.enum(["US", "Abroad"]),
  type: z.enum(["Apartment", "Villa", "Townhouse", "Penthouse"]),
  bedrooms: z.number().int().min(0),
  bathrooms: z.number().int().min(0),
  areaSqft: z.number().int().min(1),
  priceUsd: z.number().int().min(1),
  image: z.string().url(),
  images: z.array(z.string().url()).optional().default([]),
  status: z.enum(["Available", "Empty", "Sold"]),
  featured: z.boolean().optional(),
  description: z.string().trim().min(10),
  amenities: z.array(z.string().trim().min(1)).default([]),
});

const filtersSchema = z.object({
  region: z.enum(["US", "Abroad"]).optional(),
  status: z.enum(["Available", "Empty", "Sold"]).optional(),
  featured: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
  search: z.string().trim().optional(),
  limit: z
    .string()
    .regex(/^\d+$/)
    .transform((value) => Number(value))
    .optional(),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = filtersSchema.safeParse(Object.fromEntries(searchParams.entries()));

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid filters." },
        { status: 400 }
      );
    }

    const properties = await listProperties(parsed.data);
    return NextResponse.json({ data: properties, count: properties.length });
  } catch {
    return NextResponse.json({ error: "Failed to fetch properties." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = requireAdminFromRequest(request);
    if (auth.error) {
      return auth.error;
    }

    const payload = await request.json();
    const parsed = propertySchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid property data." },
        { status: 400 }
      );
    }

    const property = await createProperty(parsed.data);
    return NextResponse.json({ data: property }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create property." }, { status: 500 });
  }
}
