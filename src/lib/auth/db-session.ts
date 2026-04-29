import "server-only";
import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";

export const COOKIE = "session-db";
const EXPIRY_DAYS = 7;

export async function createSession(userId: string, ip?: string, ua?: string) {
  const expiresAt = new Date(Date.now() + EXPIRY_DAYS * 24 * 60 * 60 * 1000);
  const token = randomBytes(32).toString("base64url");

  await prisma.session.create({
    data: { token, userId, expiresAt, ipAddress: ip, userAgent: ua },
  });

  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    sameSite: "lax",
    path: "/",
  });
}

export async function verifySession(options?: { extend?: boolean }) {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { token },
  });

  if (!session || session.expiresAt < new Date()) return null;

  if (options?.extend) {
    const newExpiry = new Date(Date.now() + EXPIRY_DAYS * 24 * 60 * 60 * 1000);

    await prisma.session.update({
      where: { token },
      data: { expiresAt: newExpiry },
    });

    (await cookies()).set(COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      expires: newExpiry,
      sameSite: "lax",
      path: "/",
    });
  }

  return { userId: session.userId };
}

export async function deleteSession() {
  const token = (await cookies()).get(COOKIE)?.value;

  if (token) {
    await prisma.session.delete({ where: { token } }).catch(() => {});
  }

  (await cookies()).delete(COOKIE);
}