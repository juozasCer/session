import { atom } from "nanostores";
import { useStore } from "@nanostores/react";
import { useEffect } from "react";

export type Session = {
  userId: string;
  strategy: "jwt" | "db-session";
  verifyTime: string;
};

const $session = atom<Session | null>(null);
const $fetched = atom(false);

async function fetchSession() {
  try {
    const res = await fetch("/api/auth/session");
    $session.set(res.ok ? await res.json() : null);
  } catch {
    $session.set(null);
  }
}

export function useSession() {
  useEffect(() => {
    if (!$fetched.get()) {
      $fetched.set(true);
      fetchSession();
    }
  }, []);

  return { data: useStore($session) };
}

export function clearSession() {
  $session.set(null);
  $fetched.set(false);
}