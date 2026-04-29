"use server";

import { getSession } from "@/lib/auth/session";

export async function getProtectedData() {
  const session = await getSession();

  if (!session) {
    return { error: "Unauthorized" };
  }

  return {
    message: "Protected data from Server Action.",
    userId: session.userId,
    strategy: session.strategy,
    verifyTime: `${session.verifyTimeµs}µs`,
  };
}