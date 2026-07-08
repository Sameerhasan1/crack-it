import { createClient, SupabaseClient } from "@supabase/supabase-js";

export type AppMode = "general" | "interview" | "domain";

export interface Session {
  id: string;
  created_at: string;
  title: string;
  resume_text: string | null;
  jd_text: string | null;
  mode: AppMode;
  user_id?: string;
}

export interface Message {
  id: string;
  session_id: string;
  role: "user" | "assistant";
  content: string;
  is_question: boolean;
  created_at: string;
}

declare global {
  // eslint-disable-next-line no-var
  var __supabase: SupabaseClient | undefined;
}

function getClient(): SupabaseClient {
  if (globalThis.__supabase) return globalThis.__supabase;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing Supabase env vars. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local"
    );
  }

  globalThis.__supabase = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
      storageKey: "crackit-server",
    },
  });

  return globalThis.__supabase;
}

export const supabase = new Proxy({} as SupabaseClient, {
  get(_, prop) {
    return getClient()[prop as keyof SupabaseClient];
  },
});

export async function createSession(
  mode: AppMode,
  title = "New Session",
  userId?: string
): Promise<Session> {
  const db = getClient();
  const { data, error } = await (db as any)
    .from("sessions")
    .insert({ mode, title, ...(userId ? { user_id: userId } : {}) })
    .select()
    .single();
  if (error) throw error;
  return data as Session;
}

export async function updateSession(
  id: string,
  updates: Partial<Pick<Session, "resume_text" | "jd_text" | "title">>
) {
  const db = getClient();
  const { error } = await (db as any).from("sessions").update(updates).eq("id", id);
  if (error) throw error;
}

export async function saveMessage(
  sessionId: string,
  role: "user" | "assistant",
  content: string,
  isQuestion = false
): Promise<Message> {
  const db = getClient();
  const { data, error } = await (db as any)
    .from("messages")
    .insert({ session_id: sessionId, role, content, is_question: isQuestion })
    .select()
    .single();
  if (error) throw error;
  return data as Message;
}

export async function getSessionMessages(sessionId: string): Promise<Message[]> {
  const db = getClient();
  const { data, error } = await (db as any)
    .from("messages")
    .select("*")
    .eq("session_id", sessionId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Message[];
}
