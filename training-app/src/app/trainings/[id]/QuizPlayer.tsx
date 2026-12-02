"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { submitQuiz, type SubmitResult } from "./actions";

type Question = {
  id: string;
  text: string;
  choices: string[];
};

type Video = {
  label: string;
  url: string;
  embedUrl: string | null;
};

type Slide = {
  url: string;
  caption: string | null;
};

type ContentPage =
  | { kind: "intro"; paragraphs: string[] }
  | { kind: "image"; image: Slide }
  | { kind: "video"; video: Video; showLabel: boolean };

function buildPages(
  readingContent: string | null,
  images: Slide[],
  videos: Video[]
): ContentPage[] {
  const pages: ContentPage[] = [];
  if (readingContent) {
    const paragraphs = readingContent.split(/\n\s*\n/).map((p) => p.trim());
    pages.push({ kind: "intro", paragraphs });
  }
  for (const image of images) {
    pages.push({ kind: "image", image });
  }
  for (const video of videos) {
    pages.push({ kind: "video", video, showLabel: videos.length > 1 });
  }
  return pages;
}

function pageText(page: ContentPage): string {
  if (page.kind === "intro") return page.paragraphs.join(". ");
  if (page.kind === "image") return page.image.caption ?? "";
  return page.video.label;
}

export function QuizPlayer({
  moduleId,
  language,
  readingContent,
  images,
  videos,
  questions,
  passedAlready,
}: {
  moduleId: string;
  language: "EN" | "ES";
  readingContent: string | null;
  images: Slide[];
  videos: Video[];
  questions: Question[];
  passedAlready: boolean;
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [pending, startTransition] = useTransition();

  const pages = useMemo(
    () => buildPages(readingContent, images, videos),
    [readingContent, images, videos]
  );
  const [pageIndex, setPageIndex] = useState(0);
  const onQuiz = pageIndex >= pages.length;

  const allAnswered = questions.every((q) => answers[q.id] !== undefined);

  function handleSubmit() {
    startTransition(async () => {
      const res = await submitQuiz(moduleId, answers);
      setResult(res);
    });
  }

  function handleRetake() {
    setAnswers({});
    setResult(null);
  }

  return (
    <div className="flex flex-col gap-6 p-4">
      {!onQuiz && pages.length > 0 && (
        <>
          <PageView page={pages[pageIndex]} />
          <ReadAloudButton
            text={pageText(pages[pageIndex])}
            lang={language === "ES" ? "es-ES" : "en-US"}
          />
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setPageIndex((i) => Math.max(0, i - 1))}
              disabled={pageIndex === 0}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium disabled:opacity-40"
            >
              ← Previous
            </button>
            <span className="text-xs text-gray-500">
              {pageIndex + 1} / {pages.length}
            </span>
            <button
              type="button"
              onClick={() => setPageIndex((i) => i + 1)}
              className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white"
            >
              {pageIndex === pages.length - 1 ? "Start quiz" : "Next →"}
            </button>
          </div>
        </>
      )}

      {onQuiz && pages.length > 0 && (
        <button
          type="button"
          onClick={() => setPageIndex(pages.length - 1)}
          className="self-start text-sm text-brand"
        >
          ← Back to training
        </button>
      )}

      {(onQuiz || pages.length === 0) && (
        <>
          {passedAlready && !result && (
            <p className="rounded-lg bg-green-50 px-4 py-2 text-sm text-green-700">
              You've already passed this training. You can retake it any time.
            </p>
          )}

          <div className="flex flex-col gap-5">
            {questions.map((question, i) => (
              <fieldset key={question.id} className="flex flex-col gap-2">
                <legend className="text-sm font-medium">
                  {i + 1}. {question.text}
                </legend>
                {question.choices.map((choice, choiceIndex) => {
                  const isCorrect =
                    result?.correctIndices[question.id] === choiceIndex;
                  const isChosen = answers[question.id] === choiceIndex;
                  const showFeedback = result !== null;

                  return (
                    <label
                      key={choiceIndex}
                      className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-sm ${
                        showFeedback && isChosen && isCorrect
                          ? "border-green-400 bg-green-50"
                          : showFeedback && isChosen && !isCorrect
                            ? "border-red-400 bg-red-50"
                            : "border-gray-200"
                      }`}
                    >
                      <input
                        type="radio"
                        name={question.id}
                        disabled={result !== null}
                        checked={isChosen}
                        className="accent-brand"
                        onChange={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [question.id]: choiceIndex,
                          }))
                        }
                      />
                      {choice}
                    </label>
                  );
                })}
              </fieldset>
            ))}
          </div>

          {result === null ? (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!allAnswered || pending}
              className="rounded-lg bg-brand px-4 py-3 text-base font-medium text-white disabled:opacity-50"
            >
              {pending ? "Checking…" : "Submit answers"}
            </button>
          ) : (
            <div className="flex flex-col gap-3">
              <p
                className={`rounded-lg px-4 py-3 text-center text-sm font-medium ${
                  result.passed
                    ? "bg-green-100 text-green-700"
                    : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {result.passed
                  ? `Passed with a score of ${result.score}%.`
                  : `Scored ${result.score}%. You need 100% to pass — try again.`}
              </p>
              {!result.passed && (
                <button
                  type="button"
                  onClick={handleRetake}
                  className="rounded-lg border border-gray-300 px-4 py-3 text-base font-medium"
                >
                  Retake
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function PageView({ page }: { page: ContentPage }) {
  if (page.kind === "intro") {
    return (
      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4 text-sm leading-relaxed text-gray-700">
        {page.paragraphs.map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
      </div>
    );
  }

  if (page.kind === "image") {
    return (
      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={page.image.url} alt="" className="w-full rounded-lg" />
        {page.image.caption && (
          <p className="text-sm leading-relaxed text-gray-700">
            {page.image.caption}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      {page.showLabel && (
        <p className="text-sm font-medium text-gray-700">
          {page.video.label}
        </p>
      )}
      {page.video.embedUrl ? (
        <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
          <iframe
            src={page.video.embedUrl}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : (
        <a
          href={page.video.url}
          target="_blank"
          rel="noreferrer"
          className="rounded-xl border border-gray-300 px-4 py-3 text-center text-sm text-brand"
        >
          Watch: {page.video.label}
        </a>
      )}
    </div>
  );
}

function ReadAloudButton({ text, lang }: { text: string; lang: string }) {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  // iOS Safari can silently drop speech if the utterance is garbage-collected
  // mid-read, since it doesn't hold its own strong reference to it.
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
  }, []);

  useEffect(() => {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }, [text]);

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  if (!supported || !text) return null;

  function toggle() {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="self-start rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700"
    >
      {speaking ? "⏸ Stop" : "🔊 Listen"}
    </button>
  );
}
