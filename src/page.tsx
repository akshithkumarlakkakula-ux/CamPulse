import { request, client } from "./auth";
import { useState, useEffect, useRef } from "react";
import {
  Layers,
  Compass,
  History,
  Landmark,
  Sun,
  Moon,
  Bell,
  Bookmark,
  Clock3,
  RotateCcw,
  Check,
  Minus,
  X,
  ChevronsRight,
  Plus,
  ChevronRight,
  ChartColumn,
  MessageSquare,
  Download,
  KeyRound,
  BookOpen,
  Utensils,
  Bus,
  GraduationCap,
  Trophy,
  Building2,
  MoveLeft,
  MoveRight,
} from "lucide-react";
import { categories, day } from "./sample";
const choices = ["Disagree", "Neutral", "Agree"],
  icons = [X, Minus, Check],
  topics = [
    KeyRound,
    BookOpen,
    Utensils,
    Bus,
    GraduationCap,
    Trophy,
    Building2,
  ];
const pages = ["Pulse", "Explore", "Activity", "Decisions"],
  marks = [Layers, Compass, History, Landmark];
type Poll = {
  id: string;
  question: string;
  category: string;
  detail: string;
  tradeoff: string;
  duration: number;
  end: number;
  state: string;
  response: string;
  choice: string;
  note: string;
  updated: number;
  saved: string;
  counts: Record<string, number>;
  notes: string[];
  mine: number;
};
const active = (p: Poll) => p.state === "Open" && p.end > Date.now();
const time = (p: Poll) => {
  if (p.state === "Pending") return "Awaiting approval";
  if (p.state === "Archived") return "Earlier version";
  const n = Math.ceil((p.end - Date.now()) / day);
  return p.response
    ? p.state
    : n <= 0
      ? "Under review"
      : n === 1
        ? "Last day"
        : n + " days left";
};
function Glyph({ name }: { name: string }) {
  return (
    <i
      aria-hidden="true"
      className="glyph"
      style={{ maskImage: "url(/icons/" + name + ".png)" }}
    />
  );
}
function Tradeoff({ text }: { text: string }) {
  return (
    <div className="cost">
      <strong>Trade-off</strong>
      {text || "No trade-off was specified for this earlier version."}
    </div>
  );
}
function Art({ i }: { i: number }) {
  return i === 0 ? (
    <div className="doors">
      <img src="/doors.png" alt="Two hostel rooms and a suitcase" />
      <div>
        <MoveRight />
        <MoveLeft />
      </div>
    </div>
  ) : (
    <div
      className="drawing"
      style={{
        backgroundPosition: ((i - 1) % 3) * 50 + "% " + (i > 3 ? 100 : 0) + "%",
      }}
    />
  );
}
function Brand() {
  return (
    <>
      <svg
        width="42"
        height="42"
        viewBox="-26 -26 52 52"
        fill="none"
        stroke="currentColor"
      >
        <circle r="16" />
        {Array.from({ length: 12 }, (_, j) => (
          <path
            key={j}
            transform={"rotate(" + 30 * j + ")"}
            strokeWidth="2.3"
            d="M-5 -16V-24H4V-19H0V-21"
          />
        ))}
        <path strokeWidth="2" d="M-12 0H-6L-3 -7L2 8L6 0H12" />
      </svg>
      CamPulse
    </>
  );
}
export default function Home() {
  const [data, set] = useState<{ polls: Poll[]; name: string; admin: boolean }>(
    { polls: [], name: "", admin: false },
  );
  const [light, theme] = useState(false),
    [page, go] = useState("Pulse"),
    [modal, show] = useState(""),
    [filter, select] = useState("All"),
    [search, query] = useState(""),
    [id, pick] = useState(""),
    [msg, say] = useState(""),
    [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [order, sort] = useState<string[]>([]),
    [seen, read] = useState("");
  const [drag, move] = useState([0, 0]),
    [out, fly] = useState(false);
  const start = useRef<number[]>([]),
    timer = useRef<any>(null),
    seq = useRef(0);
  const { polls, name, admin } = data;
  function toast(t: string) {
    say(t);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => say(""), 3500);
  }
  async function api(body?: object) {
    const n = ++seq.current;
    if (body) {
      wait(true);
      say("");
    }
    try {
      const r = await request(
        "/api/pulse",
        body
          ? {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(body),
            }
          : { cache: "no-store" },
      );
      if (!r.ok)
        throw Error(
          ((await r.json()) as { message: string }).message ||
            "Could not load polls",
        );
      const d = (await r.json()) as typeof data;
      if (n === seq.current) {
        set(d);
        fail("");
      }
      return true;
    } catch (e) {
      fail(e instanceof Error ? e.message : "Connection interrupted");
      return false;
    } finally {
      if (body) wait(false);
    }
  }
  useEffect(() => {
    theme(localStorage.mode === "light");
    read(localStorage.seen || "");
    api();
  }, []);
  useEffect(() => {
    if (busy || out || drag[0] || drag[1]) return;
    const t = setInterval(() => api(), 20000);
    return () => clearInterval(t);
  }, [busy, out, drag]);
  const live = polls.filter(active),
    deck = live
      .filter((p) => !p.choice)
      .sort((a, b) => order.lastIndexOf(a.id) - order.lastIndexOf(b.id)),
    cur = deck[0],
    last = live
      .filter((p) => p.choice)
      .sort((a, b) => b.updated - a.updated)[0];
  const selected = polls.find((p) => p.id === id),
    index = cur ? categories.indexOf(cur.category) : 0,
    Topic = topics[index];
  const alerts = polls.map((p) => p.id + p.state).join();
  function open(p: Poll, m = "detail") {
    pick(p.id);
    show(m);
  }
  function nav(s: string) {
    go(s);
    show("");
    select("All");
    query("");
    window.scrollTo(0, 0);
  }
  async function vote(p: Poll, choice: string, note = p.note || "") {
    if (await api({ action: "vote", id: p.id, choice, note })) {
      show("");
      pick(p.id);
      toast(choice ? choice + " recorded" : "Response removed");
    }
  }
  async function cast(i: number) {
    if (!cur || busy || out) return;
    fly(true);
    move([i === 1 ? 0 : (i - 1) * 650, i === 1 ? -850 : -40]);
    await new Promise((r) => setTimeout(r, 235));
    await vote(cur, choices[i]);
    fly(false);
    move([0, 0]);
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") show("");
      if (!modal && page === "Pulse" && cur) {
        const i = ["ArrowLeft", "ArrowUp", "ArrowRight"].indexOf(e.key);
        if (i >= 0 && !e.repeat) {
          e.preventDefault();
          cast(i);
        }
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  function save(p: Poll) {
    api({ action: "save", id: p.id, save: !p.saved }).then(
      (ok) => ok && toast(p.saved ? "Bookmark removed" : "Saved to Activity"),
    );
  }
  const [x, y] = drag,
    dir =
      y < -55 && -y > Math.abs(x) ? 1 : Math.abs(x) > 55 ? (x < 0 ? 0 : 2) : -1;
  const buttons = (p: Poll, main = false) => (
    <div className="actions">
      {choices.map((c, i) => {
        const Icon = icons[i];
        return (
          <button
            key={c}
            disabled={busy || out}
            className={
              "a" + i + (p.choice === c || (main && dir === i) ? " chosen" : "")
            }
            onClick={() => (main ? cast(i) : vote(p, c))}
          >
            <span>
              {i === 1 ? (
                <Icon strokeWidth={2.3} />
              ) : (
                <Glyph name={i === 0 ? "thumb_down" : "thumb_up"} />
              )}
            </span>
            {c}
          </button>
        );
      })}
    </div>
  );
  const rows = (list: Poll[]) =>
    list.length ? (
      list.map((p) => (
        <button
          className="row"
          key={p.id}
          onClick={() => open(p, page === "Admin" ? "manage" : "detail")}
        >
          <div>
            <small>
              {p.state === "Approved" && <Glyph name="gavel" />}
              {p.category} · {p.state === "Idea" ? "Student idea" : time(p)}{" "}
              {p.choice && " · " + p.choice}
            </small>
            <h3>{p.question}</h3>
          </div>
          {p.saved && <Bookmark size={18} />}
          <ChevronRight />
        </button>
      ))
    ) : (
      <p>Nothing here yet.</p>
    );
  const links = pages.map((s, i) => {
    const Icon = marks[i];
    return (
      <button className={page === s ? "on" : ""} key={s} onClick={() => nav(s)}>
        {i === 0 ? (
          <Glyph name="swipe" />
        ) : i === 3 ? (
          <Glyph name="gavel" />
        ) : (
          <Icon />
        )}
        {s}
      </button>
    );
  });
  function csv() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [
          [
            "Proposal,Disagree,Neutral,Agree,Endorse",
            ...polls.map((p) =>
              [
                '"' +
                  p.question.replace(/^[=+@-]/, "'$&").replaceAll('"', '""') +
                  '"',
                ...[...choices, "Endorse"].map((c) => p.counts[c] || 0),
              ].join(","),
            ),
          ].join("\n"),
        ],
        { type: "text/csv" },
      ),
    );
    a.download = "campulse.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const list = polls
    .filter((p) =>
      page === "Activity"
        ? filter === "Saved"
          ? p.saved
          : filter === "My ideas"
            ? p.mine
            : p.choice
        : page === "Decisions"
          ? p.state !== "Pending" &&
            p.state !== "Declined" &&
            p.state !== "Archived" &&
            (p.response || p.end <= Date.now())
          : page !== "Explore" ||
            !["Pending", "Declined", "Archived"].includes(p.state),
    )
    .filter(
      (p) =>
        !["Explore", "Admin"].includes(page) ||
        ((filter === "All" ||
          p.category === filter ||
          (filter === "Pending" && p.state === "Pending") ||
          (filter === "Active" && active(p))) &&
          p.question.toLowerCase().includes(search.toLowerCase())),
    );
  return (
    <div className={light ? "app light" : "app"}>
      <div className="scene" />
      <header>
        <button className="brand" onClick={() => nav("Pulse")}>
          <Brand />
        </button>
        <nav>{links}</nav>
        <div className="tools">
          <button
            title="Switch theme"
            onClick={() => {
              localStorage.mode = light ? "dark" : "light";
              theme(!light);
            }}
          >
            {light ? <Moon /> : <Sun />}
          </button>
          <button
            title="Notifications"
            onClick={() => {
              show("Notifications");
              read(alerts);
              localStorage.seen = alerts;
            }}
          >
            <Bell />
            {alerts !== seen && <i />}
          </button>
          <button
            title="Account and administration"
            className="avatar"
            onClick={() => show("Account")}
          >
            {name.includes(" ")
              ? name
                  .trim()
                  .split(" ")
                  .filter(Boolean)
                  .map((s) => s[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase()
              : name.slice(0, 2).toUpperCase()}
          </button>
        </div>
      </header>
      {page === "Pulse" ? (
        <main>
          {cur ? (
            <>
              <div className="progress">
                <button
                  title="Undo last vote"
                  disabled={!last || busy}
                  onClick={() => vote(last, "", "")}
                >
                  <RotateCcw />
                </button>
                <div>
                  {live.map((p, j) => (
                    <b
                      key={j}
                      className={j <= live.length - deck.length ? "lit" : ""}
                    />
                  ))}
                </div>
                <small>
                  {live.length - deck.length + 1} / {live.length}
                </small>
              </div>
              <div className="stack">
                <article
                  key={cur.id}
                  className={
                    "card tone" +
                    index +
                    (out ? " out" : "") +
                    (dir !== 1 && Math.abs(x) > 10
                      ? x > 0
                        ? " warm"
                        : " cool"
                      : "")
                  }
                  style={{
                    transform:
                      "translate(" +
                      x +
                      "px," +
                      y +
                      "px) rotate(" +
                      x / 15 +
                      "deg)",
                  }}
                  onPointerDown={(e) => {
                    if (
                      busy ||
                      out ||
                      (e.target as Element).closest("button") ||
                      !e.isPrimary
                    )
                      return;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    start.current = [e.clientX, e.clientY];
                  }}
                  onPointerMove={(e) => {
                    if (start.current.length && e.isPrimary)
                      move([
                        e.clientX - start.current[0],
                        Math.min(0, e.clientY - start.current[1]),
                      ]);
                  }}
                  onPointerCancel={() => {
                    start.current = [];
                    move([0, 0]);
                  }}
                  onPointerUp={(e) => {
                    if (!start.current.length || !e.isPrimary) return;
                    start.current = [];
                    dir === -1 ? move([0, 0]) : cast(dir);
                  }}
                >
                  <div className="tag">
                    <Topic />
                    {cur.category}
                    {index === 0 ? " Life" : ""}
                  </div>
                  <button
                    className="bookmark"
                    title={cur.saved ? "Remove bookmark" : "Bookmark"}
                    onClick={() => save(cur)}
                  >
                    <Bookmark fill={cur.saved ? "currentColor" : "none"} />
                  </button>
                  <h1 className={cur.question.length > 78 ? "long" : ""}>
                    {cur.question}
                  </h1>
                  <div className="art">
                    <Art i={index} />
                  </div>
                  <Tradeoff text={cur.tradeoff} />
                  <div className="foot">
                    <span>
                      <Clock3 />
                      {time(cur)}
                    </span>
                    <button onClick={() => open(cur)}>
                      View details <ChevronRight />
                    </button>
                  </div>
                  {dir !== -1 && (
                    <strong className={"stamp a" + dir}>{choices[dir]}</strong>
                  )}
                </article>
              </div>
              {buttons(cur, true)}
              <div className="extra">
                <button onClick={() => open(cur, "Suggestion")}>
                  <MessageSquare />
                  Suggest an alternative
                </button>
                <em />
                <button
                  onClick={() => {
                    sort([...order, cur.id]);
                    if (deck.length === 1) nav("Explore");
                  }}
                >
                  Skip <ChevronsRight />
                </button>
              </div>
            </>
          ) : (
            <section>
              <h2>{name ? "You’re caught up" : "Loading polls…"}</h2>
              {name && (
                <>
                  <p>
                    You’ve responded to {live.length} active polls. You can
                    still change your choices before voting closes.
                  </p>
                  <button className="primary" onClick={() => nav("Activity")}>
                    Review votes
                  </button>{" "}
                  <button onClick={() => show("Raise an idea")}>
                    Raise an idea
                  </button>
                </>
              )}
            </section>
          )}
        </main>
      ) : (
        <section>
          <div className="title">
            <h2>{page}</h2>
            {page === "Admin" ? (
              <button onClick={csv}>
                <Download /> CSV
              </button>
            ) : page === "Explore" ? (
              <button className="primary" onClick={() => show("Create poll")}>
                <Plus />
                Create poll
              </button>
            ) : null}
          </div>
          {page === "Decisions" ? (
            <p>See how campus proposals turned out and what changed.</p>
          ) : page === "Activity" ? (
            <div className="tabs">
              {["All", "Saved", "My ideas"].map((s) => (
                <button
                  key={s}
                  className={filter === s ? "primary" : ""}
                  onClick={() => select(s)}
                >
                  {s === "All" ? "My votes" : s}
                </button>
              ))}
            </div>
          ) : (
            <>
              {page === "Admin" && (
                <p>
                  {live.length} active polls ·{" "}
                  {polls.reduce(
                    (sum, p) =>
                      sum + choices.reduce((n, c) => n + (p.counts[c] || 0), 0),
                    0,
                  )}{" "}
                  votes · {polls.filter((p) => p.state === "Pending").length}{" "}
                  pending
                </p>
              )}
              <div className="tabs">
                {page === "Admin" && (
                  <button
                    className="primary"
                    onClick={() => show("Create poll")}
                  >
                    <Plus />
                    Create poll
                  </button>
                )}
                {page === "Admin" && (
                  <button onClick={() => select("Pending")}>
                    Review pending
                  </button>
                )}
                {admin && page === "Explore" && (
                  <button onClick={() => nav("Admin")}>
                    <ChartColumn />
                    Admin
                  </button>
                )}
              </div>
              <div className="tabs">
                <input
                  placeholder="Search proposals"
                  value={search}
                  onChange={(e) => query(e.target.value)}
                />
                <select
                  aria-label="Filter proposals"
                  value={filter}
                  onChange={(e) => select(e.target.value)}
                >
                  {[
                    "All",
                    "Active",
                    ...(page === "Admin" ? ["Pending"] : []),
                    ...categories,
                  ].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
            </>
          )}
          {rows(
            page === "Activity"
              ? [...list].sort((a, b) => b.updated - a.updated)
              : list,
          )}
        </section>
      )}
      {modal && (
        <div
          className="veil"
          onClick={(e) => e.currentTarget === e.target && show("")}
        >
          <section role="dialog" aria-modal="true">
            <button title="Close" className="close" onClick={() => show("")}>
              <X />
            </button>
            {modal === "Account" ? (
              <>
                <h2>My campus</h2>
                <p>
                  {name} · {admin ? "Owner" : "Member"}
                </p>
                <button onClick={() => client?.auth.signOut()}>Sign out</button>
                <button className="row" onClick={() => show("Raise an idea")}>
                  Raise an idea <Plus />
                </button>
                {admin && (
                  <>
                    <button className="row" onClick={() => nav("Admin")}>
                      Admin dashboard <ChartColumn />
                    </button>
                  </>
                )}
                <button
                  className="row"
                  onClick={() => {
                    nav("Activity");
                    select("Saved");
                  }}
                >
                  Saved polls <Bookmark />
                </button>
                <p>
                  Swipe left to disagree, up for neutral, or right to agree. The
                  first seven proposals are examples. Votes are linked to your
                  account. Admin reports show totals and unattributed comments.
                </p>
              </>
            ) : modal === "Notifications" ? (
              <>
                <h2>Notifications</h2>
                {rows([...polls].reverse())}
              </>
            ) : ["Create poll", "Raise an idea"].includes(modal) ? (
              <>
                <h2>{modal}</h2>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const f = Object.fromEntries(new FormData(e.currentTarget));
                    if (
                      await api({
                        ...f,
                        action: "create",
                        days: Number(f.days),
                      })
                    ) {
                      nav(admin ? "Admin" : "Activity");
                      select(admin ? "Pending" : "My ideas");
                      toast("Submitted for admin approval");
                    }
                  }}
                >
                  <label>
                    Question
                    <input
                      required
                      name="question"
                      maxLength={110}
                      placeholder="Should we…?"
                    />
                  </label>
                  <label>
                    Category
                    <select name="category">
                      {categories.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Proposal details
                    <textarea required name="detail" maxLength={650} />
                  </label>
                  <label>
                    Trade-off
                    <textarea
                      required
                      maxLength={115}
                      name="tradeoff"
                      placeholder="Who pays, waits or gives something up?"
                    />
                  </label>
                  <label>
                    Days open after approval
                    <input
                      name="days"
                      type="number"
                      required
                      defaultValue="7"
                      min="1"
                      max="90"
                    />
                  </label>
                  <button className="primary" disabled={busy}>
                    Submit for approval
                  </button>
                </form>
              </>
            ) : (
              selected && (
                <Details
                  key={selected.id + modal}
                  {...{
                    p: selected,
                    modal,
                    buttons,
                    save,
                    vote,
                    api,
                    show,
                    busy,
                  }}
                />
              )
            )}
          </section>
        </div>
      )}
      {error ? (
        <button className="toast" onClick={() => api()}>
          {error} · Retry
        </button>
      ) : (
        msg && (
          <div className="toast" role="status">
            {msg}
            {msg.includes(" recorded") && selected && active(selected) && (
              <button
                onClick={() => {
                  show("Suggestion");
                  say("");
                }}
              >
                Add reason
              </button>
            )}
          </div>
        )
      )}
    </div>
  );
}
function Details({ p, modal, buttons, save, vote, api, show, busy }: any) {
  const manage = modal === "manage",
    idea = p.state === "Idea",
    total = choices.reduce((n, c) => n + (p.counts[c] || 0), 0);
  const [choice, change] = useState(p.choice || "Disagree");
  return (
    <>
      <small>
        {p.category} · {time(p)}
      </small>
      <h2>{p.question}</h2>
      <p>{p.detail}</p>
      <Tradeoff text={p.tradeoff} />
      {p.response && <blockquote>{p.response}</blockquote>}
      {idea && <p>{p.counts.Endorse || 0} endorsements</p>}
      {idea && p.end > Date.now() && !manage && (
        <button
          className="primary"
          onClick={() => vote(p, p.choice ? "" : "Endorse")}
        >
          {p.choice ? "Withdraw endorsement" : "Endorse idea"}
        </button>
      )}
      {p.state === "Pending" && (
        <p>
          Only the author and administrator can see this proposal until
          approval. Voting will run for {p.duration} days.
        </p>
      )}
      {!idea &&
        !["Pending", "Declined"].includes(p.state) &&
        (manage || !active(p)) && (
          <>
            <h3>
              {total} {total === 1 ? "vote" : "votes"}
            </h3>
            {choices.map((c, i) => (
              <div key={c} className={"bar a" + i}>
                {c} · {p.counts[c] || 0}{" "}
                <div>
                  <b
                    style={{
                      width: ((p.counts[c] || 0) / (total || 1)) * 100 + "%",
                    }}
                  />
                </div>
              </div>
            ))}
          </>
        )}
      {manage ? (
        <>
          {p.notes.length > 0 && (
            <>
              <h3>Reasons and suggestions</h3>
              {p.notes.map((s: string, i: number) => (
                <blockquote key={i}>{s}</blockquote>
              ))}
            </>
          )}
          {p.state === "Pending" && manage && (
            <>
              <button
                disabled={busy}
                className="primary"
                onClick={async () => {
                  if (await api({ action: "open", id: p.id })) show("");
                }}
              >
                <Glyph name="gavel" />
                Approve and open voting
              </button>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (
                    await api({
                      action: "decline",
                      id: p.id,
                      response: new FormData(e.currentTarget).get("response"),
                    })
                  )
                    show("");
                }}
              >
                <label>
                  Reason for declining
                  <textarea name="response" maxLength={400} required />
                </label>
                <button disabled={busy}>Decline proposal</button>
              </form>
            </>
          )}
          {idea && (
            <button
              className="primary"
              onClick={async () => {
                if (
                  await api({
                    action: "open",
                    id: p.id,
                    tradeoff:
                      p.tradeoff ||
                      prompt("Enter the trade-off for this older idea"),
                  })
                )
                  show("");
              }}
            >
              Open for voting · 7 days
            </button>
          )}
          {p.state === "Open" && !p.response && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (
                  await api({
                    ...Object.fromEntries(new FormData(e.currentTarget)),
                    action: "decide",
                    id: p.id,
                  })
                )
                  show("");
              }}
            >
              <label>
                Final decision
                <select name="state">
                  <option>Approved</option>
                  <option>Modified</option>
                  <option>Rejected</option>
                </select>
              </label>
              <textarea
                placeholder="Explain the decision"
                name="response"
                maxLength={400}
                required
              />
              <button className="primary" disabled={busy}>
                Close and publish decision
              </button>
            </form>
          )}
        </>
      ) : (
        active(p) && (
          <>
            {modal === "detail" && (
              <>
                {buttons(p)}
                <button onClick={() => save(p)}>
                  <Bookmark />
                  {p.saved ? "Remove bookmark" : "Save poll"}
                </button>
              </>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                vote(p, choice, new FormData(e.currentTarget).get("note"));
              }}
            >
              <label>
                My vote
                <select value={choice} onChange={(e) => change(e.target.value)}>
                  {choices.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label>
                Reason or alternative
                <textarea
                  name="note"
                  defaultValue={p.note || ""}
                  maxLength={400}
                  placeholder="What would you change?"
                  required
                />
              </label>
              <button className="primary" disabled={busy}>
                Save vote and feedback
              </button>
            </form>
          </>
        )
      )}
    </>
  );
}
