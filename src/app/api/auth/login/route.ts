import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { signToken } from "@/lib/jwt";

export async function POST(req: Request) {
  try {
    await connectDB();

    const { email, password, rememberMe } = await req.json();
    const shouldRemember = Boolean(rememberMe);

    if (!email || !password) {
      return NextResponse.json(
        { error: "All fields required" },
        { status: 400 }
      );
    }

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const token = await signToken({ id: user._id.toString() });
    const userData = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: "User",
      createdAt: user.createdAt ? new Date(user.createdAt).toISOString() : undefined,
    };

    const res = NextResponse.json({
      message: "Login success",
      token,
      user: userData,
    });

    res.cookies.set("token", token, {
      httpOnly: true,
      path: "/",
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      ...(shouldRemember ? { maxAge: 60 * 60 * 24 * 7 } : {}),
    });

    return res;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}
