import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";
import { NextResponse } from "next/server";

import { createLogger } from "@/services/logging/logging";
import { userRepository } from "@/features/user/user.repository";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "articles");

type AllowedFormat = {
  mime: string;
  extension: string;
  matchesSignature: (bytes: Uint8Array) => boolean;
};

const ALLOWED_FORMATS: AllowedFormat[] = [
  {
    mime: "image/jpeg",
    extension: "jpg",
    matchesSignature: (bytes) =>
      bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  },
  {
    mime: "image/png",
    extension: "png",
    matchesSignature: (bytes) =>
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a,
  },
  {
    mime: "image/gif",
    extension: "gif",
    matchesSignature: (bytes) =>
      bytes.length >= 6 &&
      bytes[0] === 0x47 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x38 &&
      (bytes[4] === 0x37 || bytes[4] === 0x39) &&
      bytes[5] === 0x61,
  },
  {
    mime: "image/webp",
    extension: "webp",
    matchesSignature: (bytes) =>
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50,
  },
];

export async function POST(request: Request) {
  let adminUserId = "anonymous";

  try {
    const session = await userRepository.requireAdmin();
    adminUserId = session.user.id;
  } catch (error) {
    createLogger("articles", "anonymous").warn("Unauthorized image upload attempt", {
      reason: error instanceof Error ? error.message : "forbidden",
    });
    return NextResponse.json(
      { success: false, message: "دسترسی غیرمجاز برای آپلود تصویر." },
      { status: 403 },
    );
  }

  const log = createLogger("articles", adminUserId);

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "فایل تصویر ارسال نشده است." },
        { status: 400 },
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, message: "حجم تصویر باید بین ۱ بایت تا ۵ مگابایت باشد." },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const detectedFormat = ALLOWED_FORMATS.find(
      (format) => format.mime === file.type && format.matchesSignature(buffer),
    );

    if (!detectedFormat) {
      log.warn("Rejected invalid uploaded image file", { mime: file.type, size: file.size });
      return NextResponse.json(
        {
          success: false,
          message: "فقط تصاویر معتبر با فرمت JPG، PNG، WebP یا GIF مجاز هستند.",
        },
        { status: 400 },
      );
    }

    await mkdir(UPLOAD_DIR, { recursive: true });
    const filename = `${crypto.randomUUID()}.${detectedFormat.extension}`;
    const filePath = path.join(UPLOAD_DIR, filename);
    await writeFile(filePath, buffer);

    const url = `/api/uploads/articles/${filename}`;
    log.info("Article image uploaded", { filename, size: file.size, mime: detectedFormat.mime });

    return NextResponse.json({
      success: true,
      message: "تصویر با موفقیت آپلود شد.",
      data: { url },
    });
  } catch (error) {
    log.error("Article image upload failed", error);
    return NextResponse.json(
      { success: false, message: "خطا در ذخیره‌سازی تصویر." },
      { status: 500 },
    );
  }
}
