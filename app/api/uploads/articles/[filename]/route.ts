import path from "node:path";
import { readFile } from "node:fs/promises";
import { NextResponse } from "next/server";

const UPLOAD_DIR = path.resolve(process.cwd(), "public", "uploads", "articles");
const SAFE_FILENAME_REGEX = /^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp|gif)$/;

const CONTENT_TYPE_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};

export async function GET(_request: Request, context: { params: Promise<{ filename: string }> }) {
  const { filename } = await context.params;

  if (!SAFE_FILENAME_REGEX.test(filename)) {
    return NextResponse.json({ message: "نام فایل نامعتبر است." }, { status: 400 });
  }

  const resolvedPath = path.resolve(UPLOAD_DIR, filename);
  if (!resolvedPath.startsWith(`${UPLOAD_DIR}${path.sep}`)) {
    return NextResponse.json({ message: "دسترسی غیرمجاز." }, { status: 403 });
  }

  try {
    const fileBuffer = await readFile(resolvedPath);
    const ext = filename.split(".").pop()?.toLowerCase() ?? "jpg";
    const contentType = CONTENT_TYPE_BY_EXT[ext] ?? "application/octet-stream";

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ message: "تصویر یافت نشد." }, { status: 404 });
  }
}
