'use client';

import { CldUploadButton } from 'next-cloudinary';
import { useState } from 'react';
import cn from "@/lib/cn";

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const newId = () => crypto.randomUUID().replace(/-/g, "").slice(0, 8);

type UploadInputProps = {
  brand: string;
  category: string;
  value?: string;
  label?: string;
  error?: string;
  className?: string;
  onUploaded: (image: { src: string; publicId: string }) => void;
};

export default function UploadInput({
  brand, category, value = "", label, error, className, onUploaded,
}: UploadInputProps) {
  const [uniqueId, setUniqueId] = useState(newId);
  const ready = Boolean(slug(brand) && slug(category));

  return (
    <div className="flex-1">
      {label && (
        <label className={cn("text-[11px] tracking-widest uppercase block mb-1.5", error && "text-red-600")}>
          {label}
        </label>
      )}
      <div className="flex items-center gap-2 bg-white border border-foreground/20 rounded-xs">
        <input
          readOnly
          value={value}
          placeholder={ready ? "No image uploaded" : "Fill in brand and category first"}
          className={cn("text-sm py-3 px-4 min-w-50 w-full outline-none", className)}
        />
        {ready && (
          <CldUploadButton
            signatureEndpoint="/api/sign-cloudinary-params"
            uploadPreset="house-of-neeya"
            options={{
              maxFiles: 1,
              resourceType: "image",
              folder: "house-of-neeya",
              publicId: `${slug(brand)}-${slug(category)}-${uniqueId}`,
            }}
            onSuccess={(result, { widget }) => {
              if (typeof result?.info !== "string" && result?.info) {
                onUploaded({ src: result.info.secure_url, publicId: result.info.public_id });
                setUniqueId(newId()); // fresh name for the next upload
              }
              widget.close();
            }}
            onError={(e) => console.error("Upload error:", e)}
            className="px-4 text-xs uppercase tracking-widest whitespace-nowrap cursor-pointer"
          >
            Upload
          </CldUploadButton>
        )}
      </div>
      {error && <p className="text-xs text-destructive pt-2">{error}</p>}
    </div>
  );
}