import { NextResponse } from "next/server";
import { z } from "zod";
import { createInquiry, listInquiries } from "@/lib/server/database";

const inquirySchema = z.object({
  customerName: z.string().trim().min(2),
  email: z.email(),
  phone: z.string().trim().min(6),
  propertyTitle: z.string().trim().min(2),
  propertyId: z.string().trim().optional(),
  region: z.enum(["US", "Abroad"]),
  message: z.string().trim().optional(),
  paymentMethod: z.enum(["Cash App", "Zelle", "Apple Pay", "Bitcoin", "Wire Transfer"]).optional(),
});

const filtersSchema = z.object({
  progress: z.enum(["New", "Documents Pending", "Documents Submitted", "Reviewed"]).optional(),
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

    const inquiries = await listInquiries(parsed.data.progress, parsed.data.limit);
    return NextResponse.json({ data: inquiries, count: inquiries.length });
  } catch {
    return NextResponse.json({ error: "Failed to fetch inquiries." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const parsed = inquirySchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid inquiry data." },
        { status: 400 }
      );
    }

    const inquiry = await createInquiry(parsed.data);
    return NextResponse.json({ data: inquiry }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create inquiry." }, { status: 500 });
  }
}
