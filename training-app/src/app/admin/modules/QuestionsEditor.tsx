"use client";

export type QuestionDraft = {
  text: string;
  choices: string[];
  correctIndex: number;
};

export function emptyQuestion(): QuestionDraft {
  return { text: "", choices: ["", ""], correctIndex: 0 };
}

export function QuestionsEditor({
  questions,
  onChange,
}: {
  questions: QuestionDraft[];
  onChange: (questions: QuestionDraft[]) => void;
}) {
  function updateQuestion(index: number, patch: Partial<QuestionDraft>) {
    onChange(
      questions.map((q, i) => (i === index ? { ...q, ...patch } : q))
    );
  }

  function updateChoice(qIndex: number, cIndex: number, value: string) {
    const question = questions[qIndex];
    const choices = question.choices.map((c, i) => (i === cIndex ? value : c));
    updateQuestion(qIndex, { choices });
  }

  function addChoice(qIndex: number) {
    const question = questions[qIndex];
    updateQuestion(qIndex, { choices: [...question.choices, ""] });
  }

  function removeChoice(qIndex: number, cIndex: number) {
    const question = questions[qIndex];
    if (question.choices.length <= 2) return;
    const choices = question.choices.filter((_, i) => i !== cIndex);
    const correctIndex =
      question.correctIndex >= choices.length ? 0 : question.correctIndex;
    updateQuestion(qIndex, { choices, correctIndex });
  }

  function addQuestion() {
    onChange([...questions, emptyQuestion()]);
  }

  function removeQuestion(index: number) {
    onChange(questions.filter((_, i) => i !== index));
  }

  return (
    <div className="flex flex-col gap-4">
      {questions.map((question, qIndex) => (
        <div
          key={qIndex}
          className="flex flex-col gap-2 rounded-lg border border-gray-200 p-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">
              Question {qIndex + 1}
            </span>
            {questions.length > 1 && (
              <button
                type="button"
                onClick={() => removeQuestion(qIndex)}
                className="text-xs text-red-600"
              >
                Remove
              </button>
            )}
          </div>

          <input
            value={question.text}
            onChange={(e) => updateQuestion(qIndex, { text: e.target.value })}
            placeholder="Question text"
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />

          {question.choices.map((choice, cIndex) => (
            <div key={cIndex} className="flex items-center gap-2">
              <input
                type="radio"
                name={`correct-${qIndex}`}
                checked={question.correctIndex === cIndex}
                onChange={() => updateQuestion(qIndex, { correctIndex: cIndex })}
                title="Correct answer"
                className="accent-brand"
              />
              <input
                value={choice}
                onChange={(e) => updateChoice(qIndex, cIndex, e.target.value)}
                placeholder={`Choice ${cIndex + 1}`}
                className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
              {question.choices.length > 2 && (
                <button
                  type="button"
                  onClick={() => removeChoice(qIndex, cIndex)}
                  className="text-xs text-red-600"
                >
                  ✕
                </button>
              )}
            </div>
          ))}

          <button
            type="button"
            onClick={() => addChoice(qIndex)}
            className="self-start text-xs text-brand"
          >
            + Add a choice
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={addQuestion}
        className="self-start text-sm font-medium text-brand"
      >
        + Add a question
      </button>
    </div>
  );
}
