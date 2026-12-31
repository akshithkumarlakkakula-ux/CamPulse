import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Mail, Sun, Moon } from "lucide-react";
import Home, { Brand } from "./page";
import { request } from "./auth";
import "./globals.css";

function Entrance() {
  const [light, setLight] = useState(localStorage.mode === "light");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [member, setMember] = useState(false);

  useEffect(() => {
    request("/api/session")
      .then((result) => {
        setMember(result.signedIn);
        setReady(true);
      })
      .catch(() =>
        setError(
          "Login is temporarily unavailable. Try the demo or refresh this page.",
        ),
      );
  }, []);
  useEffect(() => {
    if (!retry) return;
    const timer = setTimeout(() => setRetry(retry - 1), 1000);
    return () => clearTimeout(timer);
  }, [retry]);

  async function submit(verify: boolean) {
    if (!ready || busy) return;
    setBusy(true);
    setError("");
    try {
      if (verify) {
        await request("/api/auth/verify", { email, code });
        setMember(true);
      } else {
        await request("/api/auth/send", { email });
        setSent(true);
        setRetry(60);
        setCode("");
      }
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not connect. Try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (member) return <Home guest={false} />;
  return (
    <div className={light ? "app light" : "app"}>
      <div className="scene" />
      <header>
        <div className="brand">
          <Brand />
        </div>
        <button
          title="Switch theme"
          onClick={() => {
            localStorage.mode = light ? "dark" : "light";
            setLight(!light);
          }}
        >
          {light ? <Moon /> : <Sun />}
        </button>
      </header>
      <main>
        <section className="entry">
          <h2>{sent ? "Check your inbox" : "Have a say on campus"}</h2>
          <p>
            {sent
              ? "Enter the code sent to " + email + "."
              : "Sign in to vote on proposals and suggest changes."}
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit(sent);
            }}
          >
            {sent ? (
              <label>
                Email code
                <input
                  key="code"
                  required
                  autoFocus
                  autoComplete="one-time-code"
                  inputMode="numeric"
                  pattern="[0-9]{6,10}"
                  maxLength={10}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </label>
            ) : (
              <label>
                Email address
                <input
                  key="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
            )}
            <button className="primary" disabled={busy || !ready}>
              <Mail />
              {busy
                ? "Please wait…"
                : sent
                  ? "Verify and sign in"
                  : "Send email code"}
            </button>
            {sent && (
              <div>
                <button
                  type="button"
                  disabled={busy || !!retry}
                  onClick={() => submit(false)}
                >
                  Resend code {retry > 0 && "in " + retry + "s"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setSent(false);
                    setError("");
                    setCode("");
                  }}
                >
                  Change email
                </button>
              </div>
            )}
            {error && <p role="alert">{error}</p>}
          </form>
          <a className="try" href="/?demo">
            Try the demo
          </a>
          <small>No account needed. Sample votes stay in this tab.</small>
        </section>
      </main>
    </div>
  );
}

// Opening the demo doesn't even require a session lookup.
createRoot(document.getElementById("root")!).render(
  new URLSearchParams(location.search).has("demo") ? (
    <Home guest />
  ) : (
    <Entrance />
  ),
);
