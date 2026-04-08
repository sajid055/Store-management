// import { NextResponse } from "next/server";
// import { connectDB } from "@/lib/db";
// import  User  from "@/models/User";
// import { getUserIdFromToken } from "@/lib/auth";

// export async function PUT(req: Request) {
//   try {
//     await connectDB();

//     const userId = await getUserIdFromToken();
//     if (!userId) {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//     }

//     const { name, email } = await req.json();

//     await User.findByIdAndUpdate(userId, { name, email });

//     return NextResponse.json({ message: "Profile updated successfully" });
//   } catch (error) {
//     return NextResponse.json(
//       { error: "Failed to update profile" },
//       { status: 500 }
//     );
//   }
// }

import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { getUserIdFromToken } from "@/lib/auth";

export async function PUT(req: Request) {
  try {
    await connectDB();

    // ✅ IMPORTANT: req pass karo
    const userId = await getUserIdFromToken();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { name, email } = await req.json();

    if (!name || !email) {
      return NextResponse.json(
        { error: "Name and email required" },
        { status: 400 }
      );
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { name, email },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Profile updated successfully",
      user: {
        name: updatedUser.name,
        email: updatedUser.email,
      },
    });
  } catch (error) {
    console.error("PROFILE UPDATE ERROR:", error);

    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
