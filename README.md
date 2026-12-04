# FracKick ⚽

A soccer-themed fractions tutor for a fourth-grader who would rather be on the pitch. Load a worksheet, then kick the ball at picture answers to score goals.

## Try it

```sh
npm install
AI_PROVIDER=mock npm run dev
```

Open [localhost:3000/onboard](http://localhost:3000/onboard). Save Leo’s player profile, choose **Start a new session**, then **Use this sample →**. Read the key ideas and hit **Start Practice! ⚽**. Pick a goal to kick; a right answer is worth 10 points. If you miss, try the hint, re-kick, or skip. Running out of lives doesn’t end the round. At Full Time, see your score and what to practice next.

You can also upload a worksheet photo or PDF, or paste your own notes. Mock mode uses bundled fractions examples without a key or database. For AI feedback based on your own material, use a provider from `.env.example` instead. Profiles and sessions stay on the local filesystem.

Run `npm run check` for the submission checklist, lint and build. Run `npm run test:practice` for the game rules.

To record the sample walkthrough while the mock server is running, install Chromium with `npx playwright install chromium`, then run `npm run demo:record`. It saves `submission/demo.webm` and four screenshots. Set `DEMO_URL` if the server uses a different port.
