"use client";

import Link from "next/link";
import { useEffect, useReducer, useRef } from "react";
import { KickFooter, KickHeader, KickProgress } from "@/components/KickShell";
import { Button } from "@/components/ui";
import type { PracticeQuestion } from "@/lib/store";
import { fractionParts, goalPoints, initialRound, play, startingLives } from "./frac-kick";

function FractionPicture({ value, field }: { value: string; field: boolean }) {
  const fraction = fractionParts(value);
  if (!fraction) return null;
  const { shaded, total } = fraction;
  if (field) {
    return (
      <svg viewBox="0 0 48 48" className="fraction-picture" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <rect key={i} x={3 + i * (42 / total)} y="9" width={42 / total} height="30" fill={i < shaded ? "#f5a623" : "#fffdf4"} stroke="#1a7a3c" />
        ))}
        <circle cx="24" cy="24" r="7" fill="none" stroke="#1a7a3c" opacity=".65" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className="fraction-picture" aria-hidden="true">
      <circle cx="24" cy="24" r="21" fill={shaded === total ? "#f5a623" : "#fffdf4"} stroke="#d7850a" />
      {total > 1 && Array.from({ length: total }, (_, i) => {
        const point = (n: number) => {
          const angle = n * 2 * Math.PI / total - Math.PI / 2;
          return `${24 + 21 * Math.cos(angle)} ${24 + 21 * Math.sin(angle)}`;
        };
        return <path key={i} d={`M 24 24 L ${point(i)} A 21 21 0 0 1 ${point(i + 1)} Z`} fill={i < shaded ? "#f5a623" : "none"} stroke="#d7850a" />;
      })}
    </svg>
  );
}

export function FracKickPractice({ questions, learnerName, backHref, action }: {
  questions: PracticeQuestion[];
  learnerName: string;
  backHref: string;
  action: (form: FormData) => Promise<void>;
}) {
  const [round, dispatch] = useReducer(play, initialRound);
  const focus = useRef<HTMLElement>(null);
  const started = useRef(false);
  const { index, phase, score, lives, selected, hint, answers } = round;
  const question = questions[index];
  const choices = Object.entries(question.choices ?? {});
  const field = /field|zones/i.test(question.prompt);
  const last = index === questions.length - 1;
  const selectedValue = choices.find(([letter]) => letter === selected)?.[1] ?? "";
  const targetValue = question.choices?.[question.answer] ?? "";
  const pictured = fractionParts(selectedValue);
  const right = phase === "right";
  const wrong = phase === "wrong";
  const finished = phase === "finished";

  useEffect(() => {
    if (started.current) focus.current?.focus();
  }, [index, phase]);

  function playKick(letter: string) {
    started.current = true;
    dispatch({ type: "kick", id: question.id, choice: letter, correct: letter === question.answer });
  }

  return (
    <div className="kick-shell" data-step-page={3} data-practice-state={phase}>
      {right && <KickHeader />}
      <main className="flex-1">
        <div className="bg-surface px-4 pb-2 pt-3">
          {right && <p className="mb-1 flex justify-between text-xs text-ink-muted"><span>Step 3 of 4</span><strong className="text-warning">Practice ⚽</strong></p>}
          <KickProgress step={3} labels={wrong} />
          {!right && !wrong && <div className="mt-1 grid gap-1 text-xs font-bold text-ink-muted"><span>Step 3 of 4 — Practice</span><Link href={backHref} className="w-fit text-accent">← Back</Link></div>}
        </div>
        <form action={action}>
          {questions.map(({ id }) => <input key={id} type="hidden" name={`q_${id}`} value={answers[id] ?? ""} />)}
          <div className="kick-scoreboard">
            <span>⚽ Q {index + 1} of {questions.length}</span>
            <span>⭐ Score: {score}{right && <b className="ml-1 text-[#bbff84]">(+{goalPoints}!)</b>}</span>
            <span aria-label={`${lives} of ${startingLives} lives`}>{`${"❤️".repeat(lives)}${"🤍".repeat(startingLives - lives)}`}<span className="ml-1" aria-hidden="true">Lives</span></span>
          </div>
          {finished ? (
            <div className="p-4">
              <h1 ref={(node) => { focus.current = node; }} tabIndex={-1} className="mb-4 text-xl font-extrabold">End of practice! ⚽</h1>
              <Button type="submit" size="lg" className="w-full" data-step="submit-answers">How did I do?</Button>
            </div>
          ) : (
            <>
              <section className="kick-pitch" aria-label="Soccer pitch">
                {right ? (
                  <h1 ref={(node) => { focus.current = node; }} tabIndex={-1} className="kick-celebrate">⚽ GOAL! AMAZING! 🎉</h1>
                ) : (
                  <h1 ref={wrong ? undefined : (node) => { focus.current = node; }} tabIndex={-1} className="kick-question">{question.prompt}</h1>
                )}
                {phase === "aim" && (
                  <div className="kick-lineup">
                    <span aria-hidden="true" className="block text-4xl leading-none">⚽</span>
                    <p>👟 Kick the ball into the right goal!</p>
                  </div>
                )}
                {wrong && fractionParts(targetValue) && (
                  <div className="kick-study-picture" aria-hidden="true">
                    <FractionPicture value={targetValue} field={field} />
                  </div>
                )}
                {right && <p className="kick-confetti" aria-hidden="true">✦　🌟　🎊　✨　⭐　🎉　✦</p>}
                <fieldset className="kick-nets" style={{ gridTemplateColumns: `repeat(${Math.min(choices.length, 3)}, minmax(0, 1fr))` }} data-question-type={question.type}>
                  <legend className="sr-only">Choose a goal</legend>
                  {choices.map(([letter, value], goal) => (
                    <button
                      key={letter}
                      type="button"
                      className="kick-net"
                      data-outcome={selected === letter ? phase : right ? "dim" : undefined}
                      disabled={phase !== "aim"}
                      onClick={() => playKick(letter)}
                    >
                      <FractionPicture value={value} field={field} />
                      <strong>{value}</strong>
                      <small>⚽ Goal {goal + 1}</small>
                      {selected === letter && (
                        <span className="kick-shot" aria-hidden="true">⚽<span className="kick-call">{right ? "✅" : "❌"}</span></span>
                      )}
                    </button>
                  ))}
                </fieldset>
                {right && <p className="kick-confetti kick-confetti-bottom" aria-hidden="true">🎉　⭐　✦　🎊　🌟</p>}
              </section>
              {phase === "aim" ? (
                <div className="px-4 pb-4 pt-3">
                  <details className="kick-rules" open>
                    <summary>How to Play ⚽</summary>
                    <ul>
                      <li>⚽ Kick the ball at the right goal net</li>
                      <li>✅ Right answer = goal scored! +10 points</li>
                      <li>❌ Wrong answer = re-kick before next question</li>
                      <li>🟢 Correct goal glows green</li>
                      <li>🔴 Wrong goal glows red</li>
                    </ul>
                  </details>
                  <div className="mt-3 text-center">
                    <button type="button" className="kick-hint-button" aria-expanded={hint} aria-controls="question-hint" onClick={() => dispatch({ type: "hint" })}>💡 Hint</button>
                    <p hidden={!hint} className="kick-hint mt-3" id="question-hint">{question.hint || "Look at how many equal parts there are and how many are shaded."}</p>
                  </div>
                </div>
              ) : right ? (
                <div className="grid gap-4 px-4 pb-5 pt-3">
                  <div className="kick-panel p-4 text-sm">
                    <p className="font-extrabold text-accent">✅ {question.explanation}</p>
                    <p className="mt-1 text-ink-muted">Great kick, {learnerName}! 🌟</p>
                  </div>
                  <Button size="lg" className="w-full" onClick={() => dispatch({ type: "next", last })}>{last ? "Full Time! ⚽ →" : "Next Question ⚽ →"}</Button>
                </div>
              ) : (
                <div className="kick-miss grid gap-3 px-4 pb-6 text-center">
                  <h2 ref={(node) => { focus.current = node; }} tabIndex={-1} className="kick-oops">Oops! 😅</h2>
                  <p className="kick-miss-note">
                    😅 Not quite! {pictured && `${selectedValue} means ${pictured.shaded} out of ${pictured.total} equal ${field ? "zones" : "slices"}. `}
                    Try again — you&apos;ve got this, {learnerName}! 💪
                  </p>
                  <p className="kick-hint">💡 Hint: {question.hint || "Count ALL the parts first, then count the shaded ones!"}</p>
                  <Button size="lg" className="w-full" onClick={() => dispatch({ type: "retry" })}>🔄 Re-Kick! Try Again</Button>
                  <button type="button" className="kick-skip" onClick={() => dispatch({ type: "skip", id: question.id, last })}>Skip →</button>
                </div>
              )}
            </>
          )}
        </form>
      </main>
      {right && <KickFooter step={3} />}
    </div>
  );
}
