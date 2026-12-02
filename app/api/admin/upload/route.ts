import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guards";
import { isCloudinaryConfigured, uploadImageBuffer } from "@/lib/cloudinary";
import { saveLocalProductImage } from "@/lib/storage/local-upload";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

function getImageStorageMode(): "local" | "cloudinary" {
  const mode = process.env.IMAGE_STORAGE?.trim().toLowerCase();
  if (mode === "local") return "local";
  // Default to Cloudinary so Vercel/serverless deploys keep images permanently
  return "cloudinary";
}

export async function POST(request: Request) {
  try {
    await requireAdminApi();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const folder = String(formData.get("folder") ?? "natura/products");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Only JPEG, PNG, WebP, and GIF images are allowed." },
      { status: 400 }
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Image must be 5MB or smaller." },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const storage = getImageStorageMode();

  if (storage === "cloudinary") {
    if (!isCloudinaryConfigured()) {
      return NextResponse.json(
        {
          error:
            "IMAGE_STORAGE=cloudinary but Cloudinary is not configured. Set CLOUDINARY_* env vars, or use IMAGE_STORAGE=local.",
        },
        { status: 503 }
      );
    }

    const uploaded = await uploadImageBuffer(
      buffer,
      folder.startsWith("natura/") ? folder : "natura/products"
    );

    return NextResponse.json({
      url: uploaded.url,
      publicId: uploaded.publicId,
      storage: "cloudinary",
    });
  }

  const saved = await saveLocalProductImage(buffer, file.type, file.name);

  return NextResponse.json({
    url: saved.url,
    fileName: saved.fileName,
    storage: "local",
  });
}
