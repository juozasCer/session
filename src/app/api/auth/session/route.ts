import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";

export async function GET() {
  const session = await getSession({ extend: true });

  if (!session) {
    return NextResponse.json(null, { status: 401 });
  }

  return NextResponse.json({
    userId: session.userId,
    strategy: session.strategy,
    verifyTime: `${session.verifyTimeµs}µs`,
  });
}