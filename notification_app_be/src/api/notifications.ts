import axios from "axios";
import { Log } from "../../logging_middleware/src/index";

export interface Notification {
  ID: string;
  Type: "Event" | "Result" | "Placement";
  Message: string;
  Timestamp: string;
}

export async function fetchNotifications(): Promise<Notification[]> {
  await Log("backend", "info", "service", "Fetching all notifications");
  try {
    const res = await axios.get("http://20.207.122.201/evaluation-service/notifications", {
      headers: { Authorization: `Bearer ${process.env.AUTH_TOKEN || ""}`, "Content-Type": "application/json" },
      timeout: 10000,
    });
    await Log("backend", "info", "service", `Fetched ${res.data.notifications.length} notifications`);
    return res.data.notifications || [];
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    await Log("backend", "error", "service", `Fetch failed: ${msg}`);
    throw e;
  }
}
