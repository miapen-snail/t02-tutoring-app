import type { Metadata } from "next";
import { Suspense } from "react";
import { KickIcon, KickProgress, KickShell } from "@/components/KickShell";
import { Button } from "@/components/ui";
import { mission } from "@mission";
import { getProfile } from "@/lib/store";
import { saveOnboarding } from "./actions";

export const metadata: Metadata = { title: "Get to know me" };

export default function OnboardPage() {
  return (
    <KickShell step={1}>
      <div className="px-4 pb-8 pt-4">
        <KickProgress step={1} />
        <p className="kick-progress-label mt-5">Step 1 of 4</p>
        <h1 className="mt-1 text-2xl font-extrabold">Hey there, superstar! ⚽</h1>
        <p className="mb-4 mt-1 text-sm">Let&apos;s set up your player profile</p>
        <Suspense fallback={<p role="status">Loading…</p>}>
          <OnboardForm />
        </Suspense>
      </div>
    </KickShell>
  );
}

async function OnboardForm() {
  const profile = await getProfile();
  const fields = [
    { name: "name", label: "Your name", value: profile?.learnerName ?? mission.learner.name, maxLength: 40, required: true },
    { name: "topic", label: "What are you learning?", value: profile?.topic ?? mission.topic, maxLength: 120, required: false },
    { name: "goal", label: "Why are you learning it?", value: profile?.goal ?? mission.learner.goal, maxLength: 200, required: false },
  ];
  const level = profile?.level ?? mission.level;

  return (
    <form action={saveOnboarding}>
      <div className="kick-panel relative p-5">
        {["top-2 left-2", "top-2 right-2", "bottom-2 left-2", "bottom-2 right-2"].map((position) => (
          <span key={position} aria-hidden="true" className={`pointer-events-none absolute text-xl opacity-20 ${position}`}>⚽</span>
        ))}
        <div className="mx-auto mb-5 grid size-20 place-items-center rounded-full border-3 border-accent bg-page text-accent">
          <KickIcon icon="shirt" className="size-9" />
        </div>
        <input type="hidden" name="persona" value={profile?.persona ?? mission.learner.persona} />
        {fields.map(({ name, label, value, maxLength, required }) => (
          <label className="mb-4 block" key={name}>
            <span className="kick-label">{label}</span>
            <input name={name} type="text" defaultValue={value} required={required} maxLength={maxLength} className="kick-input text-sm font-bold" />
          </label>
        ))}
        <fieldset>
          <legend className="kick-label">What&apos;s your level?</legend>
          <div className="grid grid-cols-3 gap-2">
            {(["Beginner", "Intermediate", "Advanced"] as const).map((label) => (
              <label key={label} className="relative">
                <input className="kick-level-input sr-only" type="radio" name="level" value={label.toLowerCase()} defaultChecked={level === label.toLowerCase()} />
                <span className="kick-level">{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <Button type="submit" size="lg" className="mt-6 w-full" data-step="save-profile">Save &amp; Kick Off! ⚽</Button>
    </form>
  );
}
