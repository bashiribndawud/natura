"use client";

import * as React from "react";
import Image from "next/image";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

type ImageUploadFieldProps = {
  name?: string;
  altName?: string;
  folder?: string;
  defaultUrl?: string;
  defaultAlt?: string;
  label?: string;
};

export function ImageUploadField({
  name = "imageUrl",
  altName = "imageAlt",
  folder = "natura/products",
  defaultUrl = "",
  defaultAlt = "",
  label = "Image",
}: ImageUploadFieldProps) {
  const [url, setUrl] = React.useState(defaultUrl);
  const [alt, setAlt] = React.useState(defaultAlt);
  const [uploading, setUploading] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  async function onFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setMessage(null);

    const body = new FormData();
    body.set("file", file);
    body.set("folder", folder);

    try {
      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body,
      });
      const data = (await response.json()) as { url?: string; error?: string };

      if (!response.ok || !data.url) {
        setMessage(data.error ?? "Upload failed.");
        return;
      }

      setUrl(data.url);
      setMessage("Image uploaded.");
    } catch {
      setMessage("Upload failed. You can paste an image URL instead.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium">{label}</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          <Upload data-icon="inline-start" />
          {uploading ? "Uploading…" : "Upload"}
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={onFileChange}
        />
      </div>

      {url ? (
        <div className="relative aspect-[4/3] max-w-xs overflow-hidden rounded-lg border border-brand-sand bg-white">
          <Image
            src={url}
            alt={alt || "Preview"}
            fill
            className="object-cover"
            unoptimized={url.startsWith("/")}
          />
        </div>
      ) : null}

      <div>
        <label htmlFor={name} className="mb-1.5 block text-xs text-muted-foreground">
          Image URL
        </label>
        <input
          id={name}
          name={name}
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="https://… or /product-image/…"
          className="w-full rounded-lg border border-brand-sand bg-white px-3 py-2 text-sm outline-none focus:border-brand-forest focus:ring-2 focus:ring-brand-forest/20"
        />
      </div>

      <div>
        <label htmlFor={altName} className="mb-1.5 block text-xs text-muted-foreground">
          Alt text
        </label>
        <input
          id={altName}
          name={altName}
          value={alt}
          onChange={(event) => setAlt(event.target.value)}
          className="w-full rounded-lg border border-brand-sand bg-white px-3 py-2 text-sm outline-none focus:border-brand-forest focus:ring-2 focus:ring-brand-forest/20"
        />
      </div>

      {message ? (
        <p className="text-xs text-muted-foreground">{message}</p>
      ) : null}
    </div>
  );
}
