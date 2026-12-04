import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { KickProgress, KickShell } from "@/components/KickShell";
import { getProfile } from "@/lib/store";
import { mission } from "@mission";
import { MaterialForm } from "./MaterialForm";
import { useSample } from "./actions";

export const metadata: Metadata = { title: "What I'm studying" };

export default function NewSessionPage() {
  return (
    <KickShell step={2}>
      <div className="px-4 pb-6 pt-3">
        <KickProgress step={2} />
        <Link href="/" className="my-3 block text-sm font-bold text-accent">← Back</Link>
        <h1 className="text-2xl font-extrabold">Load Your Playbook! 📋</h1>
        <p className="mb-4 mt-1 text-sm text-ink-muted">{mission.material.prompt}</p>
        <Suspense fallback={<p role="status">Loading…</p>}>
          <MaterialGate />
        </Suspense>
      </div>
    </KickShell>
  );
}

async function MaterialGate() {
  const profile = await getProfile();
  if (!profile) redirect("/onboard");
  return (
    <>
      <form id="sample-material" action={useSample} />
      <MaterialForm kinds={mission.material.kinds} learnerName={profile.learnerName} />
    </>
  );
}
