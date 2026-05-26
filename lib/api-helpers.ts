import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { getAuthOptions } from "@/lib/auth-options";
import { connectDB } from "@/lib/mongodb";
import { apiErrorMessage, logError } from "@/lib/logger";

export async function withAuth(
  handler: () => Promise<NextResponse>
): Promise<NextResponse> {
  try {
    const session = await getServerSession(getAuthOptions());
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    await connectDB();
    return await handler();
  } catch (error) {
    logError("API", error);
    return NextResponse.json(
      { error: apiErrorMessage(error) },
      { status: 500 }
    );
  }
}
