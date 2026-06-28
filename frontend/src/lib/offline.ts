type QueueItem = { path: string; payload: unknown; createdAt: string };

export function enqueue(path: string, payload: unknown) {
  const queue = JSON.parse(localStorage.getItem("pap.offline.queue") ?? "[]") as QueueItem[];
  queue.push({ path, payload, createdAt: new Date().toISOString() });
  localStorage.setItem("pap.offline.queue", JSON.stringify(queue));
}

export async function flushQueue(submit: (item: QueueItem) => Promise<void>) {
  const queue = JSON.parse(localStorage.getItem("pap.offline.queue") ?? "[]") as QueueItem[];
  const remaining: QueueItem[] = [];
  for (const item of queue) {
    try { await submit(item); } catch { remaining.push(item); }
  }
  localStorage.setItem("pap.offline.queue", JSON.stringify(remaining));
  return remaining.length;
}
