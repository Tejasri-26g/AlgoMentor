import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { tutorChat, type ChatMessage } from "@/lib/groq";

export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await request.json();
  const { conceptId, conceptName, problemName, messages } = body ?? {};

  if (!conceptName || !problemName || !Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json(
      { error: "Missing conceptName, problemName, or messages" },
      { status: 400 }
    );
  }

  // Count recent failed/attempted (not solved) logs on this concept, to give
  // the model a little context on how stuck this student has been.
  let recentMistakeCount = 0;
  if (conceptId) {
    const { count } = await supabase
      .from("problems_logged")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("concept_id", conceptId)
      .in("status", ["attempted", "failed"]);
    recentMistakeCount = count ?? 0;
  }

  try {
    const reply = await tutorChat({
      conceptName,
      problemName,
      recentMistakeCount,
      history: messages as ChatMessage[],
    });
    return NextResponse.json({ reply });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
