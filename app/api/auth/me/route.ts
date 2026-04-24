import { NextRequest, NextResponse } from "next/server";
import { readAuthUserFromRequest } from "@/lib/server/auth";

export async function GET(request: NextRequest) {
  const user = readAuthUserFromRequest(request);

  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  return NextResponse.json({
    data: {
      userId: user.userId,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    },
  });
}