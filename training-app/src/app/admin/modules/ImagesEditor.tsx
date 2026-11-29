"use client";

import { useRef, useState } from "react";

export type ImageDraft = { file: File; previewUrl: string };

export function ImagesEditor({
  name,
  images,
  onChange,
}: {
  name: string;
  images: ImageDraft[];
  onChange: (images: ImageDraft[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  function addFiles(fileList: FileList | null) {
    if (!fileList) return;
    const added = Array.from(fileList).map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    onChange([...images, ...added]);
    if (inputRef.current) inputRef.current.value = "";
  }

  function remove(index: number) {
    onChange(images.filter((_, i) => i !== index));
  }

  return (
    <div className="flex flex-col gap-2">
      {images.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {images.map((image, index) => (
            <div key={index} className="relative">
              <img
                src={image.previewUrl}
                alt=""
                className="h-20 w-20 rounded-lg border border-gray-200 object-cover"
              />
              <button
                type="button"
                onClick={() => remove(index)}
                className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-xs text-white"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => addFiles(e.target.files)}
        className="text-sm"
      />
      <p className="text-xs text-gray-500">
        Pick the slide images in the order you want them to appear.
      </p>

      {/* Submitted as real files on the form, in display order */}
      {images.map((image, index) => {
        const dt = new DataTransfer();
        dt.items.add(image.file);
        return (
          <input
            key={index}
            type="file"
            name={name}
            className="hidden"
            ref={(el) => {
              if (el) el.files = dt.files;
            }}
          />
        );
      })}
    </div>
  );
}
