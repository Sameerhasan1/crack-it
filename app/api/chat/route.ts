import { NextRequest, NextResponse } from "next/server";
import { streamChat, detectQuestion } from "@/app/lib/gemini";
import { saveMessage } from "@/app/lib/supabase";
import type { AppMode } from "@/app/lib/supabase";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const {
      messages,
      sessionId,
      mode = "general",
      resumeText,
      jdText,
    }: {
      messages: Array<{ role: "user" | "assistant"; content: string }>;
      sessionId: string;
      mode: AppMode;
      resumeText?: string;
      jdText?: string;
    } = await req.json();

    if (!messages?.length) {
      return NextResponse.json({ error: "No messages provided" }, { status: 400 });
    }

    const lastUserMessage = messages[messages.length - 1];
    const isQuestion = detectQuestion(lastUserMessage.content);

    if (sessionId) {
      await saveMessage(sessionId, "user", lastUserMessage.content, isQuestion).catch(console.error);
    }

    const stream = await streamChat(messages, mode, resumeText, jdText);

    const encoder = new TextEncoder();
    let fullResponse = "";

    const readable = new ReadableStream({
      async start(controller) {
        try {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: "meta", isQuestion })}\n\n`)
          );

          for await (const chunk of stream) {
            const text = chunk.text();
            fullResponse += text;
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ type: "chunk", text })}\n\n`)
            );
          }

          if (sessionId) {
            await saveMessage(sessionId, "assistant", fullResponse, false).catch(console.error);
          }

          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "done" })}\n\n`));
          controller.close();
        } catch (err) {
          controller.error(err);
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error: any) {
    console.error("Chat API error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
