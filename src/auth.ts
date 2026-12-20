import { createClient } from "@supabase/supabase-js";
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const client = url && key ? createClient(url, key) : null;
export async function request(path: string, options: RequestInit = {}) {
  const token = (await client?.auth.getSession())?.data.session?.access_token;
  if (!token) throw new Error("Sign in again.");
  const headers = new Headers(options.headers);
  headers.set("Authorization", "Bearer " + token);
  return fetch(path, { ...options, headers });
}
