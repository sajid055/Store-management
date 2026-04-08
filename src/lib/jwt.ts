import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET!;

// 🔐 Sign token
export function signToken(payload: { id: string }) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

// 🔓 Verify token
export function verifyToken(token: string) {
  return jwt.verify(token, JWT_SECRET);
}
