"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { KickIcon } from "@/components/KickShell";
import { Button, Notice } from "@/components/ui";
import { mission } from "@mission";
import { MAX_FILES, PrepError, preparePages } from "@/lib/upload/prepare";
import { saveMaterial, startSession } from "./actions";

const ACCEPTS: Record<string, string> = {
  photo: "image/jpeg,image/png,image/webp,image/heic,image/heif",
  pdf: "application/pdf",
};

type Status = { kind: "idle" } | { kind: "working"; message: string } | { kind: "error"; message: string };

export function MaterialForm({ kinds, learnerName }: { kinds: string[]; learnerName: string }) {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const working = status.kind === "working";
  const allowText = kinds.includes("text");
  const fileKinds = kinds.filter((k) => k !== "text");
  const accept = fileKinds.flatMap((k) => (ACCEPTS[k] ?? "").split(",")).filter(Boolean).join(",");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = String(form.get("text") ?? "").trim();
    if (!text && !files.length) {
      return setStatus({ kind: "error", message: "Add some text or choose a photo or PDF first." });
    }

    let sessionId: string | undefined;
    try {
      setStatus({ kind: "working", message: "Starting the session…" });
      const started = await startSession();
      if ("error" in started) throw new PrepError(started.error);
      sessionId = started.sessionId;

      let pageCount = 0;
      if (files.length) {
        const pages = await preparePages(files, (done, total) =>
          setStatus({ kind: "working", message: `Preparing files (${Math.min(done + 1, total)} of ${total})…` }),
        );
        for (const [i, page] of pages.entries()) {
          setStatus({ kind: "working", message: `Uploading page ${i + 1} of ${pages.length}…` });
          const res = await fetch(`/api/sessions/${sessionId}/pages/${i + 1}`, {
            method: "POST",
            headers: { "Content-Type": "image/jpeg" },
            body: page.blob,
          });
          if (!res.ok) throw new PrepError(`Page ${i + 1} (${page.label}) didn't upload. Check your connection and try again.`);
        }
        pageCount = pages.length;
      }

      setStatus({ kind: "working", message: "Saving…" });
      const saved = await saveMaterial({ sessionId, text, pageCount });
      if ("error" in saved) throw new PrepError(saved.error);
    } catch (e) {
      const message = e instanceof PrepError ? e.message : "Something went wrong. Please try again.";
      setStatus({ kind: "error", message });
      return;
    }
    router.push(`/sessions/${sessionId}/material`);
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      {fileKinds.length > 0 && (
        <div className="grid gap-2">
          <label className="flex cursor-pointer flex-col items-center gap-1 rounded-card border-2 border-dashed border-accent bg-surface px-4 py-6 text-center focus-within:outline-2 focus-within:outline-focus">
            <KickIcon icon="camera" className="mb-2 size-10 text-accent" />
            <span className="text-sm font-extrabold text-accent">Tap to take a photo of your worksheet</span>
            <span className="text-xs text-ink-muted">Snap {learnerName}&apos;s fractions worksheet from school ⚽</span>
            <input
              type="file"
              multiple
              accept={accept}
              className="sr-only"
              disabled={working}
              onChange={(event) => {
                setFiles(Array.from(event.target.files ?? []).slice(0, MAX_FILES));
                setStatus({ kind: "idle" });
              }}
            />
            <span className="sr-only">You can also upload a photo or PDF.</span>
          </label>
          {files.length > 0 && (
            <ul className="text-sm text-ink-muted">
              {files.map((file, index) => <li key={index}>• {file.name}</li>)}
            </ul>
          )}
        </div>
      )}
      {allowText && (
        <>
          {fileKinds.length > 0 && (
            <div className="flex items-center gap-3 text-xs font-bold text-ink-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">OR</div>
          )}
          <textarea
            name="text"
            rows={3}
            aria-label="Study notes"
            disabled={working}
            placeholder={mission.material.examples}
            className="kick-input border-line text-sm"
          />
        </>
      )}
      <div className="mt-1">
        <p className="mb-2 text-sm font-bold text-accent">Or try this sample ⚽</p>
        <div className="rounded-card border border-[#efdb9b] bg-[#fff9e6] p-3 text-sm">
          <h2 className="font-bold">Sample: 4th Grade Fractions</h2>
          <ol className="my-2 list-inside list-decimal space-y-1 text-ink-muted">
            <li>Which pizza shows 1/2? 🍕🍕🍕🍕</li>
            <li>What is 1/4 + 1/4?</li>
            <li>Which fraction is bigger: 2/3 or 1/3?</li>
          </ol>
          <button type="submit" form="sample-material" disabled={working} data-step="use-sample" className="cursor-pointer py-1 font-bold text-warning">
            Use this sample →
          </button>
        </div>
      </div>
      {status.kind === "error" && <Notice tone="danger">{status.message}</Notice>}
      {status.kind === "working" && <Notice>{status.message}</Notice>}
      <Button type="submit" size="lg" disabled={working} className="mt-2 w-full">
        {working ? "Working…" : "Start Practice! ⚽"}
      </Button>
    </form>
  );
}
