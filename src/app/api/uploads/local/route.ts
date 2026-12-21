import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isR2Configured, sanitizeMediaKey } from "@/lib/r2";

export async function POST(request: Request) {
  try {
    if (isR2Configured()) {
      return NextResponse.json(
        { error: "Use R2 presigned upload in production." },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") ?? "audio");
    const folder = folderRaw === "images" ? "images" : "audio";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File is required." }, { status: 400 });
    }

    const key = sanitizeMediaKey(folder, file.name);
    const destPath = path.join(process.cwd(), "public", "uploads", key);
    const destDir = path.dirname(destPath);
    if (!fs.existsSync(destDir)) {
      fs.mkdirSync(destDir, { recursive: true });
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(destPath, bytes);

    return NextResponse.json({
      ok: true,
      publicUrl: `/uploads/${key}`,
      key,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Local upload failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
