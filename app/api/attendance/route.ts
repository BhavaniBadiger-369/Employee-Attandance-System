import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromCookie } from "@/lib/auth";

function normalizeDate(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export async function GET(req: Request) {
  const user = await getUserFromCookie(req.headers.get("cookie"));
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const url = new URL(req.url);
  const today = normalizeDate(new Date());
  const startDate = new Date(today.getTime() - 29 * 24 * 60 * 60 * 1000);

  const todayRecord = await prisma.attendance.findUnique({
    where: {
      userId_date: {
        userId: user.id,
        date: today,
      },
    },
  });

  const history = await prisma.attendance.findMany({
    where: {
      userId: user.id,
      date: {
        gte: startDate,
      },
    },
    orderBy: {
      date: "desc",
    },
  });

  return NextResponse.json({
    todayRecord,
    history,
  });
}

export async function POST(req: Request) {
  const user = await getUserFromCookie(req.headers.get("cookie"));
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = await req.json();
  const status = String(body.status || "").toUpperCase();
  const note = body.note ? String(body.note).trim() : null;

  if (!status) {
    return NextResponse.json({ error: "Attendance status is required." }, { status: 400 });
  }

  const today = normalizeDate(new Date());
  const existing = await prisma.attendance.findUnique({
    where: {
      userId_date: {
        userId: user.id,
        date: today,
      },
    },
  });

  if (existing && user.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Attendance already submitted for today. Contact admin to modify." },
      { status: 409 }
    );
  }

  const attendance = existing
    ? await prisma.attendance.update({
        where: { id: existing.id },
        data: {
          status,
          note,
          submittedBy: "ADMIN",
          submittedAt: new Date(),
        },
      })
    : await prisma.attendance.create({
        data: {
          userId: user.id,
          date: today,
          status,
          note,
          submittedBy: user.role === "ADMIN" ? "ADMIN" : "EMPLOYEE",
          submittedAt: new Date(),
        },
      });

  return NextResponse.json(attendance);
}

export async function PATCH(req: Request) {
  const user = await getUserFromCookie(req.headers.get("cookie"));
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const body = await req.json();
  const employeeId = body.employeeId !== undefined ? Number(body.employeeId) : user.id;
  const dateString = String(body.date || "");
  const status = String(body.status || "").toUpperCase();
  const note = body.note ? String(body.note).trim() : null;

  if (!dateString || !status) {
    return NextResponse.json({ error: "Date and attendance status are required." }, { status: 400 });
  }

  const date = normalizeDate(new Date(dateString));
  if (Number.isNaN(date.getTime())) {
    return NextResponse.json({ error: "Invalid date." }, { status: 400 });
  }

  const attendance = await prisma.attendance.upsert({
    where: {
      userId_date: {
        userId: employeeId,
        date,
      },
    },
    create: {
      userId: employeeId,
      date,
      status,
      note,
      submittedBy: "ADMIN",
      submittedAt: new Date(),
    },
    update: {
      status,
      note,
      submittedBy: "ADMIN",
      submittedAt: new Date(),
    },
  });

  return NextResponse.json(attendance);
}
