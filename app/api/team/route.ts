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
  const dateParam = url.searchParams.get("date") || "";
  const targetDate = dateParam ? new Date(dateParam) : new Date();
  const selectedDate = normalizeDate(targetDate);
  const windowStart = new Date(selectedDate.getTime() - 6 * 24 * 60 * 60 * 1000);

  const employees =
    user.role === "ADMIN"
      ? await prisma.user.findMany({
          where: { role: { not: "ADMIN" } },
          include: {
            attendance: {
              where: { date: { gte: windowStart } },
              orderBy: { date: "desc" },
            },
          },
        })
      : await prisma.user.findMany({
          where: { managerId: user.id },
          include: {
            attendance: {
              where: { date: { gte: windowStart } },
              orderBy: { date: "desc" },
            },
          },
        });

  const summary = { office: 0, wfh: 0, sick: 0, leave: 0, total: employees.length };

  const rows = employees.map((employee) => {
    const attendanceByDate = new Map(
      employee.attendance.map((record) => [record.date.toISOString(), record])
    );

    const statusRecord = attendanceByDate.get(selectedDate.toISOString());
    const recent = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(windowStart.getTime() + index * 24 * 60 * 60 * 1000);
      const record = attendanceByDate.get(date.toISOString());
      return record ? record.status : null;
    });

    if (statusRecord) {
      if (statusRecord.status === "OFFICE") summary.office += 1;
      if (statusRecord.status === "WFH") summary.wfh += 1;
      if (statusRecord.status === "SICK") summary.sick += 1;
      if (statusRecord.status === "LEAVE") summary.leave += 1;
    }

    return {
      id: employee.id,
      name: employee.name,
      email: employee.email,
      role: employee.role,
      status: statusRecord?.status || "-",
      recent,
    };
  });

  return NextResponse.json({
    date: selectedDate.toISOString(),
    summary,
    rows,
  });
}
