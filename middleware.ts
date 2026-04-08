// import { NextRequest, NextResponse } from "next/server";
// import { jwtVerify } from "jose";

// const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET!);

// export async function middleware(req: NextRequest) {
//   const token = req.cookies.get("token")?.value;
//   const { pathname } = req.nextUrl;

//   let validToken = false;

//   if (token) {
//     try {
//       await jwtVerify(token, JWT_SECRET);
//       validToken = true;
//     } catch {
//       validToken = false;
//     }
//   }

//   if (pathname.startsWith("/home") && !validToken) {
//     return NextResponse.redirect(new URL("/login", req.url));
//   }

//   if ((pathname === "/login" || pathname === "/signup") && validToken) {
//     return NextResponse.redirect(new URL("/home", req.url));
//   }

//   return NextResponse.next();
// }

// export const config = {
//   matcher: ["/home/:path*", "/login", "/signup"],
// };


import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET!);

export async function middleware(req: NextRequest) {
  const token = req.cookies.get("token")?.value;
  const { pathname } = req.nextUrl;

  let validToken = false;

  if (token) {
    try {
      await jwtVerify(token, JWT_SECRET);
      validToken = true;
    } catch {
      validToken = false;
    }
  }

  // 🔐 PROTECTED ROUTES
  const protectedRoutes = [
    "/home",
    "/profile",
    "/settings",
    "/change-password",
  ];

  if (
    protectedRoutes.some((route) => pathname.startsWith(route)) &&
    !validToken
  ) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // 🔁 Auth pages pe logged-in user ko home bhejo
  if ((pathname === "/login" || pathname === "/signup") && validToken) {
    return NextResponse.redirect(new URL("/home", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/home/:path*",
    "/profile/:path*",
    "/settings/:path*",
    "/change-password/:path*",
    "/login",
    "/signup",
  ],
};
