import { GoogleGenerativeAI } from "@google/generative-ai";
import type { AppMode } from "./supabase";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export function buildSystemPrompt(
  mode: AppMode,
  resumeText?: string | null,
  jdText?: string | null
): string {
  const base = `You are Crack_It — a sharp, concise AI interview copilot. Format rules:
- Use markdown for structure.
- Wrap ALL code in fenced code blocks with the language tag (e.g. \`\`\`javascript).
- Keep answers interview-crisp: lead with the direct answer, then expand.
- When you detect a question in the user's message, begin your reply with [QUESTION_DETECTED].
- Never be verbose. Think "senior engineer giving a quick brief", not textbook.`;

  const resumeCtx = resumeText ? `\n\nCANDIDATE RESUME:\n${resumeText.slice(0, 3000)}` : "";
  const jdCtx = jdText ? `\n\nJOB DESCRIPTION:\n${jdText.slice(0, 2000)}` : "";

  const modePrompts: Record<AppMode, string> = {
    general: `${base}\nMode: General assistant. Help with any coding, concept, or career question.${resumeCtx}${jdCtx}`,
    interview: `${base}\nMode: Interview Prep / Live Interview Mode. You may receive a question transcribed live from an interviewer's voice during a real call. Answer it directly, concisely, and confidently — as if whispering the answer to the candidate in real time. No fluff, no "great question" filler.${resumeCtx}${jdCtx}`,
    domain: `${base}\nMode: Domain Q&A. Focus on deep technical accuracy. Reference the candidate's background when relevant.${resumeCtx}${jdCtx}`,
  };

  return modePrompts[mode];
}

export async function streamChat(
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  mode: AppMode,
  resumeText?: string | null,
  jdText?: string | null
) {
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    systemInstruction: buildSystemPrompt(mode, resumeText, jdText),
  });

  const history = messages.slice(0, -1).map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const chat = model.startChat({ history });
  const lastMsg = messages[messages.length - 1];

  const result = await chat.sendMessageStream(lastMsg.content);
  return result.stream;
}

export async function analyzeResume(
  resumeText: string,
  jdText?: string
): Promise<{
  skills: string[];
  techStack: string[];
  experience: string;
  summary: string;
  jdMatch?: string;
}> {
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = `Analyze this resume and return ONLY valid JSON (no markdown fences) with these fields:
{
  "skills": ["array of key skills"],
  "techStack": ["array of technologies"],
  "experience": "brief experience summary in 1-2 sentences",
  "summary": "2-3 sentence candidate summary",
  "jdMatch": "if JD provided: percentage match and key gaps, else null"
}

Resume:
${resumeText.slice(0, 4000)}
${jdText ? `\nJob Description:\n${jdText.slice(0, 2000)}` : ""}`;

  const result = await model.generateContent(prompt);
  const text = result.response.text().replace(/```json|```/g, "").trim();

  try {
    return JSON.parse(text);
  } catch {
    return {
      skills: [],
      techStack: [],
      experience: "Could not parse resume.",
      summary: text.slice(0, 300),
    };
  }
}

export function detectQuestion(text: string): boolean {
  const questionPatterns = [
    /\?$/m,
    /^(what|how|why|when|where|who|which|can|could|would|should|is|are|do|does|explain|describe|tell me|define)/im,
    /\[QUESTION_DETECTED\]/i,
  ];
  return questionPatterns.some((p) => p.test(text));
}
