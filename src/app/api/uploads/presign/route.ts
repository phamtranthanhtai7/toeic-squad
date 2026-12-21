import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createR2PresignedUpload, isR2Configured } from "@/lib/r2";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "admin") {
      return NextResponse.json(
        { error: "Only group admins can upload media files." },
        { status: 403 }
      );
    }

    const body = (await request.json()) as {
      filename?: string;
      contentType?: string;
      folder?: "audio" | "images";
    };

    const filename = (body.filename ?? "").trim();
    const contentType = (body.contentType ?? "application/octet-stream").trim();
    const folder = body.folder === "images" ? "images" : "audio";

    if (!filename) {
      return NextResponse.json(
        { error: "Filename is required." },
        { status: 400 }
      );
    }

    if (!isR2Configured()) {
      return NextResponse.json({
        mode: "local",
        uploadUrl: "/api/uploads/local",
        folder,
      });
    }

    const signed = await createR2PresignedUpload({
      folder,
      filename,
      contentType,
    });

    return NextResponse.json({
      mode: "r2",
      uploadUrl: signed.uploadUrl,
      publicUrl: signed.publicUrl,
      key: signed.key,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to prepare upload.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
