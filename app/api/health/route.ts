import { NextResponse } from "next/server";
import mongoose from "mongoose";

export async function GET() {
  const checks: Record<string, string> = {
    app: "ok",
    timestamp: new Date().toISOString(),
  };

  let status = 200;

  if (process.env.MONGODB_URI) {
    try {
      if (mongoose.connection.readyState === 1) {
        checks.database = "connected";
      } else {
        await mongoose.connect(process.env.MONGODB_URI, {
          serverSelectionTimeoutMS: 5000,
          maxPoolSize: 1,
        });
        checks.database = "connected";
        await mongoose.disconnect();
      }
    } catch {
      checks.database = "unavailable";
      status = 503;
    }
  } else {
    checks.database = "not_configured";
    status = 503;
  }

  return NextResponse.json(
    { status: status === 200 ? "healthy" : "degraded", checks },
    { status }
  );
}
