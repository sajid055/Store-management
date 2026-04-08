import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { getUserIdFromToken } from "@/lib/auth";

export async function GET() {
  try {
    const userId = await getUserIdFromToken();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const user = await User.findById(userId).select("name email createdAt");
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: "User",
        createdAt: user.createdAt ? new Date(user.createdAt).toISOString() : undefined,
      },
    });
  } catch (error) {
    console.error("ACCOUNT_ME_ERROR:", error);

    const code = (error as { code?: string })?.code;
    if (code === "ECONNREFUSED" || code === "ENOTFOUND" || code === "ETIMEDOUT") {
      return NextResponse.json(
        {
          error:
            "Database temporarily unavailable. Check MONGODB_URI or network/DNS access to MongoDB.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json({ error: "Failed to fetch account" }, { status: 500 });
  }
}
