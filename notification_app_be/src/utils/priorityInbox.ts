import { Notification } from "../api/notifications";
import { Log } from "../../logging_middleware/src/index";

export interface ScoredNotification extends Notification {
  score: number;
  rank: number;
}

const TYPE_WEIGHT: Record<string, number> = { Placement: 3, Result: 2, Event: 1 };

export function computePriorityScore(n: Notification, minTs: number, maxTs: number): number {
  const w = TYPE_WEIGHT[n.Type] ?? 0;
  const t = new Date(n.Timestamp).getTime();
  const recency = maxTs > minTs ? (t - minTs) / (maxTs - minTs) : 0;
  return w * 10 + recency;
}

export async function getTopNPriorityNotifications(notifications: Notification[], n: number = 10): Promise<ScoredNotification[]> {
  await Log("backend", "info", "service", `Ranking ${notifications.length} notifications, top ${n}`);
  if (notifications.length === 0) return [];
  const timestamps = notifications.map(x => new Date(x.Timestamp).getTime());
  const minTs = Math.min(...timestamps);
  const maxTs = Math.max(...timestamps);
  const scored = notifications.map((notif, i) => ({ ...notif, score: computePriorityScore(notif, minTs, maxTs), rank: i }));
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, n).map((item, i) => ({ ...item, rank: i + 1 }));
}
