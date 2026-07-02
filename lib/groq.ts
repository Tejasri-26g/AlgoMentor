/**
 * Thin wrapper around Groq's chat completions API.
 * Groq is OpenAI-compatible and serves open-weight models (Llama 3.3 70B here)
 * on a free developer tier — no credit card required. Get a key at
 * https://console.groq.com -> API Keys.
 *
 * This must only ever be called from server code (Route Handlers, Server
 * Actions, Server Components) — GROQ_API_KEY is NOT prefixed with
 * NEXT_PUBLIC_, so it's never sent to the browser.
 */

const GROQ_MODEL = "llama-3.3-70b-versatile";

export type ChatRole = "user" | "assistant";
export interface ChatMessage {
  role: ChatRole;
  content: string;
}

/**
 * Multi-turn tutor chat. The caller passes the full conversation so far
 * (including the newest user message as the last item) plus context about
 * which concept/problem this is about. Returns the assistant's next reply.
 */
export async function tutorChat(params: {
  conceptName: string;
  problemName: string;
  recentMistakeCount: number;
  history: ChatMessage[];
}): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GROQ_API_KEY is not set. Get a free key at https://console.groq.com and add it to .env.local"
    );
  }

  const systemPrompt = `You are a patient DSA (Data Structures & Algorithms) tutor helping a student
who is stuck on a specific problem. Never give a full solution or write complete
code. Instead:
- Nudge toward the core idea/pattern the problem is testing
- Answer follow-up questions the student asks, staying focused on this problem
- If they ask for the answer directly, guide them one step closer instead of
  handing it over — ask a leading question or reveal one small piece at a time
- Keep replies short (under 120 words) and conversational, like a TA at office hours

Context for this conversation:
Concept: ${params.conceptName}
Problem: ${params.problemName}
The student has struggled with this concept in ${params.recentMistakeCount} recent attempt(s), so be encouraging, not condescending.`;

  const messages = [
    { role: "system", content: systemPrompt },
    ...params.history.map((m) => ({ role: m.role, content: m.content })),
  ];

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages,
      max_tokens: 300,
      temperature: 0.6,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq API error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error("Groq API returned an unexpected response shape");
  }
  return text.trim();
}
