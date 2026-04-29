import "server-only";

const store = new Map<string, { count: number; expires: number }>();

type Options = {
  window?: number;
  max?: number;
};

export function rateLimit(
  key: string,
  { window = 60, max = 10 }: Options = {}
) {
  const now = Date.now();
  const record = store.get(key);

  if (!record || record.expires < now) {
    store.set(key, { count: 1, expires: now + window * 1000 });
    return { success: true, remaining: max - 1 };
  }

  if (record.count >= max) {
    return { success: false, remaining: 0 };
  }

  record.count++;
  return { success: true, remaining: max - record.count };
}