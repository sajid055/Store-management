import { NextResponse } from "next/server";
import { getReports } from "@/lib/reportRepo";

export async function GET() {
  try {
    const reports = await getReports();
    return NextResponse.json(reports);
  } catch {
    return NextResponse.json({ error: "Failed to load reports" }, { status: 500 });
  }
}
