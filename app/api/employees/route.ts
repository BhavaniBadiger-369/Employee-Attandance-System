import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromCookie, hashPassword } from "@/lib/auth";

export async function GET(req: Request) {
  const user = await getUserFromCookie(req.headers.get("cookie"));
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const employees = await prisma.user.findMany({
    orderBy: { name: "asc" },
  });

  return NextResponse.json(employees);
}

export async function POST(req: Request) {
  const user = await getUserFromCookie(req.headers.get("cookie"));
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = await req.json();
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const role = String(body.role || "EMPLOYEE").toUpperCase();
  const managerId = body.managerId ? Number(body.managerId) : null;
  const password = String(body.password || "").trim();

  if (!name || !email || !password) {
    return NextResponse.json(
      { error: "Name, email, and password are required." },
      { status: 400 }
    );
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "Email is already registered." }, { status: 409 });
  }

  const employee = await prisma.user.create({
    data: {
      name,
      email,
      role: role as any,
      password: hashPassword(password),
      managerId,
    },
  });

  return NextResponse.json(employee);
}
