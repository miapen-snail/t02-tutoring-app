// Your mission, in one file. This is the first place to personalize: who the
// app is for, what they're learning, what the practice looks like, and which
// features (src/features/) are turned on. Nothing here needs a restart beyond
// the usual dev-server reload.

export type Level = "beginner" | "intermediate" | "advanced";
export type QuestionType = "multiple_choice" | "fill_in" | "short_answer" | "scenario" | "flashcard";
export type MaterialKind = "text" | "photo" | "pdf";
export type FeedbackTone = "encouraging" | "direct" | "playful";

export interface MissionConfig {
  appName: string;
  tagline: string;
  learner: { name: string; persona: string; goal: string }; // screen 1
  topic: string;
  level: Level; // screen 1
  material: { kinds: MaterialKind[]; prompt: string; examples: string }; // screen 2
  practice: { questionTypes: QuestionType[]; count: number }; // screen 3
  feedback: { tone: FeedbackTone }; // screen 4
  features: string[]; // ids from src/features
  theme: { accent: string; headingFont?: string };
}

export const mission: MissionConfig = {
  appName: "⚽ FracKick",
  tagline: "Kick your way to fraction confidence.",
  learner: {
    name: "Leo",
    persona: "a 9-year-old fourth grader who loves soccer and gets frustrated when math feels like homework",
    goal: "To get better at math and score goals! ⚽",
  },
  topic: "Fractions 🍕",
  level: "beginner",
  material: {
    kinds: ["text", "photo", "pdf"],
    prompt: "Show me what you're working on",
    examples: "Paste your notes here...",
  },
  practice: {
    questionTypes: ["multiple_choice"],
    count: 5,
  },
  feedback: { tone: "playful" },
  features: [],
  theme: { accent: "#1A7A3C" },
};
