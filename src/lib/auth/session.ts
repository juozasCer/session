import "server-only";
import { cookies } from "next/headers";
import * as jwt from "@/lib/auth/jwt";
import * as dbSession from "@/lib/auth/db-session";
import { cache } from "react";

export type Strategy = "jwt" | "db-session";

export type Session = {
  userId: string;
  strategy: Strategy;
  verifyTimeµs: number;
};

export const getSession = cache(async (options?: {
  extend?: boolean;
}): Promise<Session | null> => {
  const cookieStore = await cookies();

  if (cookieStore.has(jwt.COOKIE)) {
    const start = performance.now();
    const session = await jwt.verifySession();
    const µs = Math.round((performance.now() - start) * 1000);

    if (!session) return null;
    return { userId: session.userId, strategy: "jwt", verifyTimeµs: µs };
  }

  if (cookieStore.has(dbSession.COOKIE)) {
    const start = performance.now();
    const session = await dbSession.verifySession(options);
    const µs = Math.round((performance.now() - start) * 1000);

    if (!session) return null;
    return {
      userId: session.userId,
      strategy: "db-session",
      verifyTimeµs: µs,
    };
  }

  return null;
});