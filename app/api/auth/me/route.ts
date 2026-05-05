import { NextResponse } from "next/server";
import { getUserFromCookie } from "@/lib/auth";

export async function GET(req: Request) {
  const user = await getUserFromCookie(req.headers.get("cookie"));
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  return NextResponse.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    managerId: user.managerId,
  });
}
