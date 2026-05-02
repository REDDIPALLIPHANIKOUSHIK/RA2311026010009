import dotenv from "dotenv";
dotenv.config();
import { fetchNotifications } from "./api/notifications";
import { getTopNPriorityNotifications } from "./utils/priorityInbox";
import { Log } from "../../logging_middleware/src/index";

async function main() {
  await Log("backend", "info", "service", "Priority Inbox started");
  try {
    console.log("\n========== PRIORITY INBOX - STAGE 1 ==========\n");
    const all = await fetchNotifications();
    console.log(`Total notifications fetched: ${all.length}\n`);
    const top10 = await getTopNPriorityNotifications(all, 10);
    console.log("TOP 10 PRIORITY NOTIFICATIONS:");
    console.log("-".repeat(70));
    top10.forEach(n => {
      console.log(`  ${n.rank}. [${n.Type.padEnd(9)}] Score: ${n.score.toFixed(4)} | ${n.Message} | ${n.Timestamp}`);
    });
    console.log("-".repeat(70));
    console.log("\nDone!");
    await Log("backend", "info", "service", "Priority Inbox completed");
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    await Log("backend", "fatal", "service", `Fatal error: ${msg}`);
    console.error("Error:", msg);
  }
}
main();
