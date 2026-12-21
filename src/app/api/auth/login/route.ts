import { NextResponse } from "next/server";
import { createSession, verifyPassword } from "@/lib/auth";
import { queryOne } from "@/lib/db";

interface UserRow {
  id: number;
  username: string;
  email: string;
  display_name: string;
  password_hash: string;
  role: "admin" | "member";
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      identifier?: string;
      password?: string;
    };

    const identifier = (body.identifier ?? "").trim().toLowerCase();
    const password = body.password ?? "";

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Please enter your username/email and password." },
        { status: 400 }
      );
    }

    const user = await queryOne<UserRow>(
      "SELECT id, username, email, display_name, password_hash, role FROM users WHERE username = ? OR email = ?",
      [identifier, identifier]
    );

    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json(
        { error: "Invalid username/email or password." },
        { status: 401 }
      );
    }

    await createSession(user.id);

    return NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        display_name: user.display_name,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Login failed. Please try again." },
      { status: 500 }
    );
  }
}
