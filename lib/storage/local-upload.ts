import "server-only";

import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const PUBLIC_UPLOAD_DIR = "product-image";

const EXT_BY_TYPE: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

export function getLocalUploadRoot() {
  return path.join(process.cwd(), "public", PUBLIC_UPLOAD_DIR);
}

/**
 * Saves an uploaded image under /public/product-image and returns a public URL path.
 */
export async function saveLocalProductImage(
  buffer: Buffer,
  mimeType: string,
  originalName?: string
): Promise<{ url: string; fileName: string }> {
  const ext =
    EXT_BY_TYPE[mimeType] ??
    path.extname(originalName ?? "").toLowerCase() ??
    ".jpg";

  const safeExt = [".jpg", ".jpeg", ".png", ".webp", ".gif"].includes(ext)
    ? ext === ".jpeg"
      ? ".jpg"
      : ext
    : ".jpg";

  const fileName = `${Date.now()}-${randomUUID().slice(0, 8)}${safeExt}`;
  const dir = getLocalUploadRoot();
  await mkdir(dir, { recursive: true });

  const absolutePath = path.join(dir, fileName);
  await writeFile(absolutePath, buffer);

  return {
    url: `/${PUBLIC_UPLOAD_DIR}/${fileName}`,
    fileName,
  };
}
