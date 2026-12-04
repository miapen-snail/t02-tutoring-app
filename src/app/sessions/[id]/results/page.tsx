import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { KickProgress, KickShell } from "@/components/KickShell";
import { Button, Card } from "@/components/ui";
import { getSession } from "@/lib/store";
import { features } from "@/features";
import { goalPoints } from "@/features/frac-kick";
import { EvaluatingAnswers } from "./EvaluatingAnswers";
import { tryNewSet } from "./actions";

export const metadata: Metadata = { title: "How did I do" };

export default function ResultsPage({ params }: PageProps<"/sessions/[id]/results">) {
  return (
    <Suspense fallback={<KickShell step={4} tone="plain"><p className="p-4">Loading…</p></KickShell>}>
      {params.then(({ id }) => <Results id={id} />)}
    </Suspense>
  );
}

async function Results({ id }: { id: string }) {
  const session = await getSession(id);
  if (!session) notFound();
  if (session.practice.status !== "ready") redirect(`/sessions/${id}/practice`);

  const { results } = session;
  const questions = [...session.practice.questions].sort((a, b) => a.position - b.position);
  const byId = new Map(results.items.map((item) => [item.question_id, item]));
  const right = results.items.filter((item) => item.result === "right").length;
  const stars = Math.round((right / Math.max(1, questions.length)) * 5);
  const missed = questions.find((q) => byId.get(q.id)?.result !== "right");
  const focus = session.material.key_ideas.find((idea) => idea.id === missed?.key_idea_id);
  const next = (focus && results.next_steps.find((step) => step.toLowerCase().includes(focus.title.toLowerCase())))
    ?? focus?.title ?? results.next_steps[0] ?? "Try another set of fraction kicks.";

  return (
    <KickShell step={4} tone="plain">
      <div className="grid gap-4 px-4 pb-6 pt-2">
        <KickProgress step={4} />
        <Link href={`/sessions/${id}/practice`} className="w-fit text-sm font-bold text-accent">← Back</Link>
        <div className="text-center">
          <div className="text-4xl" aria-hidden="true">🏆</div>
          <h1 className="mt-1 text-2xl font-extrabold">Full Time! ⚽</h1>
        </div>
        {results.status !== "ready" ? (
          <EvaluatingAnswers sessionId={id} status={results.status} error={results.error} />
        ) : (
          <>
            <div data-step="results-summary" className="grid justify-items-center gap-2 text-center">
              <p className="rounded-card bg-[#f5a623] px-6 py-3 text-lg font-extrabold text-[#402300] shadow-card">⭐ Final Score: {right * goalPoints} / {questions.length * goalPoints}</p>
              <p className="text-2xl tracking-wide" aria-label={`${stars} out of 5 stars`}>{`${"⭐".repeat(stars)}${"☆".repeat(5 - stars)}`}</p>
            </div>
            <Card title="Your Kicks ⚽">
              <ol className="grid gap-2 text-sm">
                {questions.map((q) => {
                  const item = byId.get(q.id);
                  const hit = item?.result === "right";
                  const answer = q.choices?.[q.answer] ?? q.answer;
                  const outcome = hit ? "Goal! ⚽" : item?.result === "almost" ? `Almost (answer: ${answer})`
                    : item?.result === "needs_look" ? `Needs a look (answer: ${answer})`
                    : item?.result === "skipped" ? `Skipped (answer: ${answer})` : `Missed (answer: ${answer})`;
                  return (
                    <li key={q.id} className={`rounded-control px-3 py-2 font-bold ${hit ? "bg-success-soft text-success" : "bg-danger-soft text-danger"}`}>
                      {hit ? "✅" : "❌"} Q{q.position}: {q.prompt} — {outcome}
                    </li>
                  );
                })}
              </ol>
            </Card>
            <section className="rounded-card bg-accent-soft p-4 text-sm">
              <h2 className="mb-1 font-extrabold">🎯 Practice Next:</h2>
              <p>{next}</p>
              <p className="mt-2 font-bold text-accent">You&apos;re SO close to mastering this! 🌟</p>
              <p className="mt-2 border-t border-line pt-2 text-xs text-ink-muted">💡 Tip: Use the Hint button when a question feels tricky.</p>
            </section>
            {features.map((feature) => feature.Results ? <feature.Results key={feature.id} session={session} /> : null)}
            <form action={tryNewSet.bind(null, id)}>
              <Button type="submit" size="lg" className="w-full">⚽ Practice Again!</Button>
            </form>
          </>
        )}
      </div>
    </KickShell>
  );
}
