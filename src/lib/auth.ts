// src/lib/auth.ts
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export async function getUserIdFromToken() {
  const token = (await cookies()).get("token")?.value;
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      id?: string;
      userId?: string;
      sub?: string;
    };

    return decoded.id || decoded.userId || decoded.sub || null;
  } catch {
    return null;
  }
}
