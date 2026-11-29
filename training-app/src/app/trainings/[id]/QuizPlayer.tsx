"use client";

import { useState, useTransition } from "react";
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

export function QuizPlayer({
  moduleId,
  readingContent,
  images,
  videos,
  questions,
  passedAlready,
}: {
  moduleId: string;
  readingContent: string | null;
  images: string[];
  videos: Video[];
  questions: Question[];
  passedAlready: boolean;
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [pending, startTransition] = useTransition();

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

  const paragraphs = readingContent
    ? readingContent.split(/\n\s*\n/).map((p) => p.trim())
    : [];
  const pairedWithImages = images.length > 0 && images.length === paragraphs.length;

  return (
    <div className="flex flex-col gap-6 p-4">
      {pairedWithImages ? (
        <div className="flex flex-col gap-5">
          {paragraphs.map((paragraph, i) => (
            <div
              key={i}
              className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={images[i]}
                alt=""
                className="w-full rounded-lg"
              />
              <p className="text-sm leading-relaxed text-gray-700">{paragraph}</p>
            </div>
          ))}
        </div>
      ) : (
        <>
          {images.length > 0 && (
            <div className="flex flex-col gap-3">
              {images.map((url, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={i}
                  src={url}
                  alt=""
                  className="w-full rounded-xl border border-gray-200"
                />
              ))}
            </div>
          )}

          {readingContent && (
            <div className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4 text-sm leading-relaxed text-gray-700">
              {paragraphs.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          )}
        </>
      )}

      <div className="flex flex-col gap-4">
        {videos.map((video, i) => (
          <div key={i} className="flex flex-col gap-1">
            {videos.length > 1 && (
              <p className="text-sm font-medium text-gray-700">{video.label}</p>
            )}
            {video.embedUrl ? (
              <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
                <iframe
                  src={video.embedUrl}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <a
                href={video.url}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl border border-gray-300 px-4 py-3 text-center text-sm text-brand"
              >
                Watch: {video.label}
              </a>
            )}
          </div>
        ))}
      </div>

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
              const isCorrect = result?.correctIndices[question.id] === choiceIndex;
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
                      setAnswers((prev) => ({ ...prev, [question.id]: choiceIndex }))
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
    </div>
  );
}
