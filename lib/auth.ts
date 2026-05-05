import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

const JWT_SECRET = process.env.JWT_SECRET || "change-this-secret";

export type UserRole = "ADMIN" | "MANAGER" | "EMPLOYEE";

function parseCookies(cookieHeader: string | null) {
  if (!cookieHeader) {
    return {};
  }

  return Object.fromEntries(
    cookieHeader.split(";").map((cookie) => {
      const [key, ...values] = cookie.trim().split("=");
      return [key, decodeURIComponent(values.join("="))];
    })
  );
}

export interface TokenPayload {
  userId: number;
  role: string;
}

export function createToken(userId: number, role: string) {
  return jwt.sign({ userId, role }, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string) {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch {
    return null;
  }
}

export function getTokenFromHeader(cookieHeader: string | null) {
  const cookies = parseCookies(cookieHeader);
  return cookies.attendance_token || null;
}

export async function getUserFromCookie(cookieHeader: string | null) {
  const token = getTokenFromHeader(cookieHeader);
  if (!token) {
    return null;
  }

  const payload = verifyToken(token);
  if (!payload) {
    return null;
  }

  return prisma.user.findUnique({
    where: { id: payload.userId },
  });
}

export function hashPassword(password: string) {
  return bcrypt.hashSync(password, 10);
}

export function verifyPassword(password: string, hash: string) {
  return bcrypt.compareSync(password, hash);
}
