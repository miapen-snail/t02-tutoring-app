import assert from "node:assert/strict";
import { test } from "node:test";
import { fractionParts, initialRound, play } from "./frac-kick";

test("a missed kick costs one life and a re-kick can still score once", () => {
  const miss = play(initialRound, { type: "kick", id: "q1", choice: "B", correct: false });
  assert.equal(miss.phase, "wrong");
  assert.equal(miss.lives, 2);
  assert.deepEqual(miss.answers, { q1: "B" });

  const aim = play(miss, { type: "retry" });
  assert.equal(aim.index, 0);
  const goal = play(aim, { type: "kick", id: "q1", choice: "A", correct: true });
  assert.equal(goal.phase, "right");
  assert.equal(goal.score, 10);
  assert.deepEqual(goal.answers, { q1: "A" });
  assert.equal(play(goal, { type: "kick", id: "q1", choice: "A", correct: true }), goal);
  assert.equal(play(goal, { type: "next", last: false }).index, 1);
});

test("play continues at zero lives and skipping leaves a blank answer", () => {
  const empty = { ...initialRound, lives: 0 };
  assert.equal(play(empty, { type: "hint" }).hint, true);
  const miss = play(empty, { type: "kick", id: "q5", choice: "B", correct: false });
  assert.equal(miss.lives, 0);
  const finish = play(miss, { type: "skip", id: "q5", last: true });
  assert.equal(finish.phase, "finished");
  assert.deepEqual(finish.answers, { q5: "" });
  assert.equal(finish.score, 0);
});

test("only drawable fraction labels produce picture parts", () => {
  assert.deepEqual(fractionParts(" 2 / 3 "), { shaded: 2, total: 3 });
  for (const invalid of ["2/0", "5/4", "1/256", "Same size"]) assert.equal(fractionParts(invalid), null);
});
