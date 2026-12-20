import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import Home from "./page";
import { client } from "./auth";
import "./globals.css";

function App() {
  const [id, session] = useState(""),
    [email, address] = useState(""),
    [sent, setSent] = useState(false),
    [code, token] = useState(""),
    [busy, setBusy] = useState(false),
    [error, report] = useState(""),
    [retry, setRetry] = useState(0);
  useEffect(() => {
    const sub = client?.auth.onAuthStateChange((_, s) => {
      session(s?.user.id || "");
      if (!s) {
        setSent(false);
        token("");
      }
    });
    return () => sub?.data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (retry > 0) {
      const t = setTimeout(() => setRetry(retry - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [retry]);
  async function submit(verify: boolean) {
    if (!client || busy) return;
    report("");
    setBusy(true);
    try {
      if (verify) {
        const result = await client.auth.verifyOtp({
          email: email.trim(),
          token: code.trim(),
          type: "email",
        });
        if (result.error || !result.data.session)
          report("That code is invalid or expired. Please try again.");
      } else {
        const result = await client.auth.signInWithOtp({
          email: email.trim(),
          options: { shouldCreateUser: true },
        });
        if (result.error)
          report(
            "Code could not be sent. Check the address or try again later.",
          );
        else {
          setSent(true);
          setRetry(60);
          token("");
        }
      }
    } catch {
      report("Could not reach the sign-in service. Try again.");
    } finally {
      setBusy(false);
    }
  }
  if (id) return <Home key={id} />;
  return (
    <div className="app">
      <div className="scene" />
      <main>
        <section style={{ maxWidth: 425 }}>
          <h1>CamPulse</h1>
          {!client ? (
            <p>
              Set the Supabase project URL and publishable key in .env and
              rebuild to enable email login.
            </p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submit(sent);
              }}
            >
              {sent ? (
                <>
                  <p>Enter the code sent to {email}.</p>
                  <label>
                    Email code
                    <input
                      autoFocus
                      autoComplete="one-time-code"
                      inputMode="numeric"
                      required
                      pattern="[0-9]{6,10}"
                      value={code}
                      onChange={(e) => token(e.target.value)}
                    />
                  </label>
                </>
              ) : (
                <label>
                  Email address
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => address(e.target.value)}
                  />
                </label>
              )}
              <button disabled={busy} className="primary">
                {busy
                  ? "Please wait…"
                  : sent
                    ? "Verify code"
                    : "Send login code"}
              </button>
              {sent && (
                <>
                  <button
                    type="button"
                    disabled={busy || retry > 0}
                    onClick={() => submit(false)}
                  >
                    Resend code {retry > 0 && "in " + retry + "s"}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setSent(false);
                      report("");
                    }}
                  >
                    Change email
                  </button>
                </>
              )}
              <p role="alert">{error}</p>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
