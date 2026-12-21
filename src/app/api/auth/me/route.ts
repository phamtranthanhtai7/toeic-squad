import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isD1Configured } from "@/lib/db";
import { isR2Configured } from "@/lib/r2";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({
    user,
    storage: {
      database: isD1Configured() ? "cloudflare-d1" : "local-sqlite",
      media: isR2Configured() ? "cloudflare-r2" : "local-disk",
    },
  });
}
