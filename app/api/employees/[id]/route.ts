import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromCookie, hashPassword } from "@/lib/auth";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUserFromCookie(req.headers.get("cookie"));
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await params;
  if (!id) {
    return NextResponse.json({ error: "Invalid employee ID." }, { status: 400 });
  }

  const body = await req.json();
  const data: any = {};
  if (body.name) data.name = String(body.name).trim();
  if (body.email) data.email = String(body.email).trim().toLowerCase();
  if (body.role) data.role = String(body.role).toUpperCase();
  if (Object.prototype.hasOwnProperty.call(body, "managerId")) {
    data.managerId = body.managerId ? Number(body.managerId) : null;
  }
  if (body.password) {
    data.password = hashPassword(String(body.password));
  }

  const updated = await prisma.user.update({ where: { id: Number(id) }, data });
  return NextResponse.json(updated);
}
