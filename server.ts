import express from "express";
import { createClient } from "@supabase/supabase-js";
import { database } from "./backend/database.ts";
import { pulse } from "./backend/pulse.ts";
const {
  VITE_SUPABASE_URL: url,
  VITE_SUPABASE_PUBLISHABLE_KEY: key,
  ADMIN_USER_ID: owner,
  PORT,
} = process.env;
if (!url || !key)
  throw new Error("Configure the Supabase project in .env first.");
const auth = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const db = database("campulse.sqlite");
const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "12kb" }));
app.all("/api/pulse", async (req, res) => {
  res.set("Cache-Control", "no-store");
  if (!["GET", "POST"].includes(req.method)) return res.sendStatus(405);
  const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return res.status(401).json({ message: "Please sign in." });
  const {
    data: { user },
    error,
  } = await auth.auth.getUser(token);
  if (error || !user?.email_confirmed_at || !user.email)
    return res.status(401).json({ message: "Please verify your email." });
  if (req.method === "POST" && !req.body?.action)
    return res.status(400).json({ message: "Missing action." });
  const result = pulse(
    db,
    { userId: user.id, displayName: user.email },
    user.id === owner,
    req.method === "POST" ? req.body : undefined,
  );
  res.status(result.status).json(await result.json());
});
app.use(express.static("dist"));
app.listen(Number(PORT || 3000), () =>
  console.log("CamPulse listening on port " + (PORT || 3000)),
);
