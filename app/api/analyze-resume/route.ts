import { NextRequest, NextResponse } from "next/server";
import { analyzeResume } from "@/app/lib/gemini";
import { updateSession } from "@/app/lib/supabase";

export const runtime = "nodejs";
export const maxDuration = 30;

async function extractPdfText(buffer: Buffer): Promise<string> {
  const { extractText } = await import("unpdf");
  const uint8 = new Uint8Array(buffer);
  const { text } = await extractText(uint8, { mergePages: true });
  return text;
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const jdText = (formData.get("jdText") as string) || undefined;
    const sessionId = (formData.get("sessionId") as string) || undefined;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    let resumeText = "";

    if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
      const arrayBuffer = await file.arrayBuffer();
      resumeText = await extractPdfText(Buffer.from(arrayBuffer));
    } else {
      resumeText = await file.text();
    }

    if (!resumeText.trim()) {
      return NextResponse.json(
        { error: "Could not extract text. Make sure it's a text-based PDF (not scanned)." },
        { status: 422 }
      );
    }

    const analysis = await analyzeResume(resumeText, jdText);

    if (sessionId) {
      await updateSession(sessionId, { resume_text: resumeText }).catch(console.error);
    }

    return NextResponse.json({ resumeText, analysis });
  } catch (error: any) {
    console.error("Resume analysis error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
