import { NextResponse } from "next/server";
import { generateCSV, generatePDF } from "@/lib/reportRepo";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id")!;
  const format = searchParams.get("format");

  if (!id) return NextResponse.json({ error: "Missing report id" }, { status: 400 });

  if (format === "pdf") {
    const pdf = await generatePDF(id);
    return new NextResponse(pdf, {
      headers: { "Content-Type": "application/pdf" },
    });
  }

  const csv = await generateCSV(id);
  return new NextResponse(csv, {
    headers: { "Content-Type": "text/csv" },
  });
}
