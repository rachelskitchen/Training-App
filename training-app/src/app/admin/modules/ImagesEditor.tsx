"use client";

import { useRef, useState } from "react";

export type ImageDraft = { file: File; previewUrl: string; caption: string };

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
      caption: "",
    }));
    onChange([...images, ...added]);
    if (inputRef.current) inputRef.current.value = "";
  }

  function remove(index: number) {
    onChange(images.filter((_, i) => i !== index));
  }

  function setCaption(index: number, caption: string) {
    onChange(images.map((image, i) => (i === index ? { ...image, caption } : image)));
  }

  return (
    <div className="flex flex-col gap-2">
      {images.length > 0 && (
        <div className="flex flex-col gap-3">
          {images.map((image, index) => (
            <div key={index} className="flex gap-3 rounded-lg border border-gray-200 p-2">
              <div className="relative shrink-0">
                <img
                  src={image.previewUrl}
                  alt=""
                  className="h-20 w-20 rounded-lg object-cover"
                />
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-xs text-white"
                >
                  ×
                </button>
              </div>
              <textarea
                value={image.caption}
                onChange={(e) => setCaption(index, e.target.value)}
                placeholder="Text to show next to this image (optional)"
                rows={2}
                className="flex-1 rounded-lg border border-gray-300 px-2 py-1 text-sm"
              />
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
        Pick the slide images in the order you want them to appear. Add text
        next to an image if it should show alongside that image specifically.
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

      {/* Captions submitted in the same order as the file inputs above */}
      {images.map((image, index) => (
        <input key={index} type="hidden" name={`${name}-captions`} value={image.caption} />
      ))}
    </div>
  );
}
