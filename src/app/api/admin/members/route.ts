import { NextResponse } from "next/server";
import { getCurrentUser, getGroupInviteCode } from "@/lib/auth";
import { execute, isD1Configured, query } from "@/lib/db";
import { isR2Configured } from "@/lib/r2";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const members = await query<{
      id: number;
      username: string;
      email: string;
      display_name: string;
      role: "admin" | "member";
      target_score: number;
      created_at: string;
      total_attempts: number;
    }>(
      `SELECT u.id, u.username, u.email, u.display_name, u.role, u.target_score, u.created_at,
              COUNT(a.id) as total_attempts
       FROM users u
       LEFT JOIN attempts a ON a.user_id = u.id
       GROUP BY u.id
       ORDER BY u.created_at ASC`
    );

    return NextResponse.json({
      members,
      inviteCode: getGroupInviteCode(),
      storage: {
        database: isD1Configured() ? "Cloudflare D1 (HTTP API)" : "Local SQLite (Dev Mode)",
        media: isR2Configured() ? "Cloudflare R2" : "Local Disk (Dev Mode)",
      },
    });
  } catch (err) {
    console.error("GET /api/admin/members error:", err);
    return NextResponse.json(
      { error: "Failed to load group members." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = (await request.json()) as {
      userId?: number;
      role?: "admin" | "member";
    };

    const targetId = Number(body.userId);
    const role = body.role;
    if (!Number.isInteger(targetId) || !role || !["admin", "member"].includes(role)) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    if (targetId === user.id && role !== "admin") {
      return NextResponse.json(
        { error: "You cannot remove your own admin role." },
        { status: 400 }
      );
    }

    await execute("UPDATE users SET role = ? WHERE id = ?", [role, targetId]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("PATCH /api/admin/members error:", err);
    return NextResponse.json(
      { error: "Failed to update role." },
      { status: 500 }
    );
  }
}
