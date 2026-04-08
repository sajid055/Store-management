import cron from "node-cron";
import { generateReport } from "./reportService";

// DAILY – midnight
cron.schedule("0 0 * * *", async () => {
  console.log("Running daily report generation...");
  await generateReport("DAILY");
});

// WEEKLY – Sunday midnight
cron.schedule("0 0 * * 0", async () => {
  await generateReport("WEEKLY");
});

// MONTHLY – 1st day
cron.schedule("0 0 1 * *", async () => {
  await generateReport("MONTHLY");
});
