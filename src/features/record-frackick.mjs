import { mkdir, rename } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("../..", import.meta.url));
const base = process.env.DEMO_URL ?? "http://localhost:3000";
const submission = path.join(root, "submission");
const screenshots = path.join(root, "screenshots");

async function launch() {
  try {
    return await chromium.launch({ channel: "chrome" });
  } catch {
    return chromium.launch();
  }
}

async function record() {
  await Promise.all([mkdir(submission, { recursive: true }), mkdir(screenshots, { recursive: true })]);

  const browser = await launch();
  let videoPath;
  try {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      recordVideo: { dir: submission, size: { width: 375, height: 812 } },
    });
    const page = await context.newPage();
    const video = page.video();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const beat = (ms = 4000) => page.waitForTimeout(ms);
    const click = (name) => page.getByRole("button", { name, exact: true }).click();
    const kick = (goal) => page.getByRole("button", { name: new RegExp(`Goal ${goal}$`) }).click();
    const next = () => click("Next Question ⚽ →");
    const shot = (name) => page.screenshot({
      path: path.join(screenshots, name + ".png"),
      fullPage: true,
      caret: "initial",
    });

    try {
      await page.goto(new URL("/onboard", base).href);
      await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
      await page.getByRole("heading", { name: "Hey there, superstar! ⚽" }).waitFor();
      await page.getByLabel("Your name").fill("Leo");
      await page.getByLabel("What are you learning?").fill("Fractions 🍕");
      await page.getByLabel("Why are you learning it?").fill("To get better at math and score goals! ⚽");
      await page.getByRole("radio", { name: "Beginner" }).check();
      await shot("step-1-get-to-know-me");
      await beat(6000);
      await page.locator('[data-step="save-profile"]').click();
      await page.getByRole("link", { name: "Start a new session" }).click();
      await page.getByRole("heading", { name: "Sample: 4th Grade Fractions" }).waitFor();
      await shot("step-2-what-im-studying");
      await beat(7000);
      await page.locator('[data-step="use-sample"]').click();
      await page.getByRole("heading", { name: /Key ideas/ }).waitFor({ timeout: 60000 });
      await beat(5000);
      await page.locator('[data-step="start-practice"]').click();
      await page.getByRole("heading", { name: "Which pizza shows 1/2? 🍕" }).waitFor({ timeout: 60000 });
      await beat(2500);
      await kick(1);
      await page.getByText("Score: 10", { exact: false }).waitFor();
      await beat(3500);
      await next();

      await page.getByRole("heading", { name: "Which pizza shows 1/4? 🍕" }).waitFor();
      await shot("step-3-practice");
      await beat(4500);
      await click("💡 Hint");
      await page.getByText("Count ALL the slices first, then count the shaded ones!", { exact: true }).waitFor();
      await beat();
      await click("💡 Hint");
      await kick(2);
      await page.getByRole("heading", { name: "Oops! 😅" }).waitFor();
      await page.getByLabel("2 of 3 lives").waitFor();
      await beat(5500);
      await click("🔄 Re-Kick! Try Again");
      await kick(1);
      await page.getByText("Score: 20", { exact: false }).waitFor();
      await beat();
      await next();
      await kick(1);
      await beat(2500);
      await click("Skip →");
      await kick(3);
      await beat(2000);
      await next();
      await kick(3);
      await beat(2000);
      await click("Full Time! ⚽ →");
      await page.locator('[data-step="submit-answers"]').click();
      await page.locator('[data-step="results-summary"]').waitFor({ timeout: 60000 });
      await page.getByText("⭐ Final Score: 40 / 50", { exact: true }).waitFor();
      await page.getByText(/Q3:.*Skipped \(answer: 2\/4\)/).waitFor();
      await shot("step-4-how-did-i-do");
      await beat(7500);
      if (errors.length > 0) throw new Error(errors.join("\n"));
      videoPath = await video.path();
    } finally {
      await context.close();
    }
    await rename(videoPath, path.join(submission, "demo.webm"));
    console.log("Mock walkthrough passed: all four screens, correct kick, miss, hint, re-kick, skip, and a 40 / 50 finish.");
    console.log("Recorded submission/demo.webm and four screenshots.");
  } finally {
    await browser.close();
  }
}

record().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
