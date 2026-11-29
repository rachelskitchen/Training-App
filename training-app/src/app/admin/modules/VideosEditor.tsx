"use client";

export type VideoDraft = { label: string; url: string };

export function emptyVideo(): VideoDraft {
  return { label: "", url: "" };
}

export function VideosEditor({
  videos,
  onChange,
}: {
  videos: VideoDraft[];
  onChange: (videos: VideoDraft[]) => void;
}) {
  function update(index: number, patch: Partial<VideoDraft>) {
    onChange(videos.map((v, i) => (i === index ? { ...v, ...patch } : v)));
  }

  function add() {
    onChange([...videos, emptyVideo()]);
  }

  function remove(index: number) {
    onChange(videos.filter((_, i) => i !== index));
  }

  return (
    <div className="flex flex-col gap-2">
      {videos.map((video, index) => (
        <div key={index} className="flex flex-col gap-1 rounded-lg border border-gray-200 p-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">
              Video {index + 1}
            </span>
            {videos.length > 1 && (
              <button
                type="button"
                onClick={() => remove(index)}
                className="text-xs text-red-600"
              >
                Remove
              </button>
            )}
          </div>
          <input
            value={video.label}
            onChange={(e) => update(index, { label: e.target.value })}
            placeholder="Label (e.g. Energizer)"
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
          <input
            value={video.url}
            onChange={(e) => update(index, { url: e.target.value })}
            placeholder="https://youtu.be/..."
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
      ))}

      <button type="button" onClick={add} className="self-start text-sm font-medium text-brand">
        + Add another video
      </button>
    </div>
  );
}
