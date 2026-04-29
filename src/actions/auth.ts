"use server";

import bcrypt from "bcryptjs";
import { schema } from "@/lib/schema";
import prisma from "@/lib/prisma";
import * as jwt from "@/lib/auth/jwt";
import * as dbSession from "@/lib/auth/db-session";
import { headers } from "next/headers";
import { getSession, type Strategy } from "@/lib/auth/session";
import { rateLimit } from "@/lib/auth/rate-limit";

async function getIP() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0] || "unknown";
}

async function createSession(userId: string, strategy: Strategy) {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0] || "unknown";
  const ua = h.get("user-agent") || "unknown";

  if (strategy === "db-session") {
    return dbSession.createSession(userId, ip, ua);
  }
  return jwt.createSession(userId);
}

export async function signIn(values: {
  email: string;
  password: string;
  strategy: Strategy;
}) {
  const ip = await getIP();
  const limit = rateLimit(`sign-in:${ip}`, { window: 60, max: 10 });
  if (!limit.success) {
    return { error: "Too many attempts. Try again later." };
  }

  const parsed = schema.safeParse(values);
  if (!parsed.success) {
    return { error: "Invalid input." };
  }

  const { email, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return { error: "Invalid email or password." };
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return { error: "Invalid email or password." };
  }

  await createSession(user.id, values.strategy);
  return { success: true };
}

export async function signUp(values: {
  email: string;
  password: string;
  strategy: Strategy;
}) {
  const ip = await getIP();
  const limit = rateLimit(`sign-up:${ip}`, { window: 60, max: 5 });
  if (!limit.success) {
    return { error: "Too many attempts. Try again later." };
  }

  const parsed = schema.safeParse(values);
  if (!parsed.success) {
    return { error: "Invalid input." };
  }

  const { email, password } = parsed.data;

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) {
    return { error: "An account with this email already exists." };
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { email, password: hashed },
  });

  await createSession(user.id, values.strategy);
  return { success: true };
}

export async function signOut() {
  await jwt.deleteSession();
  await dbSession.deleteSession();
  return { success: true };
}

export async function deleteAccount() {
  const session = await getSession();
  if (!session) return { error: "Unauthorized" };

  await prisma.user.delete({ where: { id: session.userId } });

  await jwt.deleteSession();
  await dbSession.deleteSession();

  return { success: true };
}