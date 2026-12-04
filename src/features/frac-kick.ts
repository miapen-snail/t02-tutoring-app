export const startingLives = 3;
export const goalPoints = 10;

export type Round = {
  index: number;
  phase: "aim" | "right" | "wrong" | "finished";
  lives: number;
  score: number;
  selected: string | null;
  answers: Record<string, string>;
  hint: boolean;
};

export type Play =
  | { type: "kick"; id: string; choice: string; correct: boolean }
  | { type: "hint" }
  | { type: "retry" }
  | { type: "skip"; id: string; last: boolean }
  | { type: "next"; last: boolean };

export const initialRound: Round = {
  index: 0,
  phase: "aim",
  lives: startingLives,
  score: 0,
  selected: null,
  answers: {},
  hint: false,
};

function advance(round: Round, last: boolean): Round {
  return { ...round, index: round.index + (last ? 0 : 1), phase: last ? "finished" : "aim", selected: null, hint: false };
}

export function play(round: Round, action: Play): Round {
  switch (action.type) {
    case "kick": {
      if (round.phase !== "aim") return round;
      return {
        ...round,
        phase: action.correct ? "right" : "wrong",
        selected: action.choice,
        score: round.score + (action.correct ? goalPoints : 0),
        lives: Math.max(0, round.lives - (action.correct ? 0 : 1)),
        answers: { ...round.answers, [action.id]: action.choice },
      };
    }
    case "hint":
      return round.phase === "aim" ? { ...round, hint: !round.hint } : round;
    case "retry":
      return round.phase === "wrong" ? { ...round, phase: "aim", selected: null, hint: false } : round;
    case "skip":
      return round.phase === "wrong"
        ? advance({ ...round, answers: { ...round.answers, [action.id]: "" } }, action.last)
        : round;
    case "next":
      return round.phase === "right" ? advance(round, action.last) : round;
  }
}

export function fractionParts(value: string) {
  const match = /^(\d+)\s*\/\s*(\d+)$/.exec(value.trim());
  if (!match) return null;
  const shaded = Number(match[1]);
  const total = Number(match[2]);
  return total >= 1 && total <= 16 && shaded <= total ? { shaded, total } : null;
}
