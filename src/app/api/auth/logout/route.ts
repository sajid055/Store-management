// import { NextResponse } from "next/server";

// export async function POST() {
//   const response = NextResponse.json(
//     { message: "Logged out successfully" },
//     { status: 200 }
//   );

//   // token cookie clear
//   response.cookies.set("token", "", {
//     httpOnly: true,
//     expires: new Date(0),
//     path: "/",
//   });

//   return response;
// }


import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json(
    { message: "Logged out successfully" },
    { status: 200 }
  );

  // token cookie clear (optional, if using cookie auth)
  response.cookies.set("token", "", {
    httpOnly: true,
    expires: new Date(0),
    path: "/",
  });

  return response;
}
