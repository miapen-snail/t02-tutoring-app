import Link from "next/link";
import type { ReactNode } from "react";
import { APP_NAME } from "@/theme/brand";

type Icon = "profile" | "shirt" | "camera" | "ball" | "cup";

const paths: Record<Icon, string> = {
  profile: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm0 14a8 8 0 0 1-5.6-2.3c.3-2.4 2.5-3.7 5.6-3.7s5.3 1.3 5.6 3.7A8 8 0 0 1 12 20Z",
  shirt: "m8 3 4 2 4-2 7 4-3 6-3-1v9H7v-9l-3 1-3-6 7-4Z",
  camera: "M4 5h4l2-3h4l2 3h4a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3Zm8 3a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Zm0 2a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Z",
  ball: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM7 5l2 3-2 4H4v-1c0-2.5 1-4.5 3-6Zm10 0c2 1.5 3 3.5 3 6v1h-3l-2-4 2-3Zm1 11 1 1a8 8 0 0 1-5 3l-1-3 3-2 2 1ZM5 17l1-1 2-1 3 2-1 3a8 8 0 0 1-5-3Z",
  cup: "M6 3h12v2h5v3a6 6 0 0 1-6 6 6 6 0 0 1-4 3v3h5v2H6v-2h5v-3a6 6 0 0 1-4-3 6 6 0 0 1-6-6V5h5v-2ZM3 7v1a4 4 0 0 0 3 4V7H3Zm15 0v5a4 4 0 0 0 3-4V7h-3Z",
};

export function KickIcon({ icon, className }: { icon: Icon; className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} aria-hidden="true"><path fill="currentColor" d={paths[icon]} /></svg>;
}

export function KickProgress({ step, labels = false }: { step: number; labels?: boolean }) {
  return (
    <div className="kick-progress" role="img" aria-label={`Step ${step} of 4`}>
      {[1, 2, 3, 4].map((n) => (
        <div key={n} aria-hidden="true">
          {labels && <small>Step {n}</small>}
          <span data-progress={n < step ? "done" : n === step ? "current" : "upcoming"} />
        </div>
      ))}
    </div>
  );
}

export function KickHeader() {
  return (
    <header className="kick-header">
      <Link href="/" className="text-xl font-extrabold">{APP_NAME}</Link>
      <Link href="/onboard" aria-label="Player profile"><KickIcon icon="profile" className="size-6" /></Link>
    </header>
  );
}

export function KickFooter({ step }: { step: number }) {
  return (
    <nav className="kick-footer" aria-label="FracKick">
      <Link href="/onboard" aria-label="Player profile" aria-current={step === 1 ? "step" : undefined}><KickIcon icon="profile" className="size-6" /></Link>
      <Link href="/sessions/new" aria-label="Playbook" aria-current={step === 2 || step === 3 ? "step" : undefined}><KickIcon icon="ball" className="size-6" /></Link>
      <Link href="/" aria-label="Session history"><KickIcon icon="cup" className="size-6" /></Link>
    </nav>
  );
}

export function KickShell({ step, tone, children }: { step: number; tone?: "plain"; children: ReactNode }) {
  return (
    <div className="kick-shell" data-step-page={step}>
      {tone !== "plain" && <KickHeader />}
      <main className="flex-1">{children}</main>
      {tone !== "plain" && <KickFooter step={step} />}
    </div>
  );
}
