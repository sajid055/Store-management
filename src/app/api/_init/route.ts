import "@/lib/reportCron";

export async function GET() {
  return Response.json({ status: "cron initialized" });
}
