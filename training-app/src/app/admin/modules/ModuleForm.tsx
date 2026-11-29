"use client";

import { useActionState, useEffect, useState } from "react";
import { createModule, type ModuleFormState } from "./actions";
import {
  QuestionsEditor,
  emptyQuestion,
  type QuestionDraft,
} from "./QuestionsEditor";
import { VideosEditor, emptyVideo, type VideoDraft } from "./VideosEditor";
import { ImagesEditor, type ImageDraft } from "./ImagesEditor";

const initialState: ModuleFormState = {};

type LanguageDraft = {
  readingContent: string;
  images: ImageDraft[];
  videos: VideoDraft[];
  questions: QuestionDraft[];
};

function emptyLanguageDraft(): LanguageDraft {
  return {
    readingContent: "",
    images: [],
    videos: [emptyVideo()],
    questions: [emptyQuestion()],
  };
}

export function ModuleForm({
  existingCategories,
}: {
  existingCategories: string[];
}) {
  const [state, formAction, pending] = useActionState(
    createModule,
    initialState
  );
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [en, setEn] = useState<LanguageDraft>(emptyLanguageDraft());
  const [es, setEs] = useState<LanguageDraft>(emptyLanguageDraft());
  const [tab, setTab] = useState<"EN" | "ES">("EN");

  const active = tab === "EN" ? en : es;
  const setActive = tab === "EN" ? setEn : setEs;

  useEffect(() => {
    if (state.success) {
      setTitle("");
      setCategory("");
      setEn(emptyLanguageDraft());
      setEs(emptyLanguageDraft());
      setTab("EN");
    }
  }, [state.success]);

  return (
    <form
      action={formAction}
      className="flex flex-col gap-4 rounded-xl border border-gray-200 p-4"
    >
      <h2 className="text-sm font-semibold">Add a training module</h2>

      <label className="flex flex-col gap-1 text-sm">
        Title
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          name="title"
          required
          className="rounded-lg border border-gray-300 px-3 py-2"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Category
        <input
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          name="category"
          list="existing-categories"
          placeholder="e.g. Onboarding, FOH"
          className="rounded-lg border border-gray-300 px-3 py-2"
        />
        <datalist id="existing-categories">
          {existingCategories.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </label>

      <div className="flex gap-2">
        {(["EN", "ES"] as const).map((lang) => (
          <button
            key={lang}
            type="button"
            onClick={() => setTab(lang)}
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              tab === lang
                ? "bg-brand text-white"
                : "border border-gray-300 text-gray-600"
            }`}
          >
            {lang === "EN" ? "English" : "Español"}
          </button>
        ))}
      </div>

      <label className="flex flex-col gap-1 text-sm">
        {tab === "EN" ? "English" : "Spanish"} reading content (optional)
        <textarea
          value={active.readingContent}
          onChange={(e) => setActive({ ...active, readingContent: e.target.value })}
          placeholder="Paste or write the text employees should read. Leave blank for a video-only module."
          rows={6}
          className="rounded-lg border border-gray-300 px-3 py-2"
        />
      </label>

      <div className="flex flex-col gap-1 text-sm">
        {tab === "EN" ? "English" : "Spanish"} slide images (optional)
        <div className={tab === "EN" ? "" : "hidden"}>
          <ImagesEditor
            name="en-images"
            images={en.images}
            onChange={(images) => setEn({ ...en, images })}
          />
        </div>
        <div className={tab === "ES" ? "" : "hidden"}>
          <ImagesEditor
            name="es-images"
            images={es.images}
            onChange={(images) => setEs({ ...es, images })}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1 text-sm">
        {tab === "EN" ? "English" : "Spanish"} videos (optional if there's reading content)
        <VideosEditor
          videos={active.videos}
          onChange={(videos) => setActive({ ...active, videos })}
        />
      </div>

      <QuestionsEditor
        questions={active.questions}
        onChange={(questions) => setActive({ ...active, questions })}
      />

      <input type="hidden" name="en" value={JSON.stringify(en)} />
      <input type="hidden" name="es" value={JSON.stringify(es)} />

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
          Training module added.
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save training module"}
      </button>
    </form>
  );
}
