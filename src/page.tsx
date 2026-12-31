import { request } from "./auth";
import { useState, useEffect, useRef } from "react";
import {
  MessagesSquare,
  Layers,
  Compass,
  History,
  Landmark,
  Sun,
  Moon,
  Bell,
  Bookmark,
  RotateCcw,
  Check,
  Minus,
  X,
  ChevronsRight,
  Plus,
  ChevronRight,
  ChartColumn,
  MessageSquare,
  KeyRound,
  BookOpen,
  Utensils,
  Bus,
  GraduationCap,
  Trophy,
  Building2,
} from "lucide-react";
import { categories, seed } from "./sample";
import { choices, Poll, active, time, Glyph } from "./pollUi";
import { PollDetails } from "./PollDetails";
import { VoteCard } from "./VoteCard";
import { Explore } from "./Explore";
import { CreatePollForm } from "./CreatePollForm";
const icons = [X, Minus, Check],
  topics = [
    KeyRound,
    BookOpen,
    Utensils,
    Bus,
    GraduationCap,
    Trophy,
    Building2,
    MessagesSquare,
  ];
const pages = ["Pulse", "Explore", "Activity", "Decisions"],
  marks = [Layers, Compass, History, Landmark];
export function Brand() {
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
export default function Home({ guest }: { guest: boolean }) {
  const [data, setData] = useState<{
    polls: Poll[];
    name: string;
    admin: boolean;
  }>({ polls: [], name: "", admin: false });
  const [light, setLight] = useState(localStorage.mode === "light"),
    [page, setPage] = useState("Pulse"),
    [modal, setModal] = useState(""),
    [filter, setFilter] = useState("All"),
    [search, setSearch] = useState(""),
    [id, setSelectedId] = useState(""),
    [msg, setMessage] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [order, setOrder] = useState<string[]>([]),
    [seen, setSeen] = useState("");
  const [drag, setDrag] = useState([0, 0]),
    [out, setLeaving] = useState(false);
  const start = useRef<number[]>([]),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined),
    requestNumber = useRef(0);
  const { polls, name, admin } = data;
  function toast(t: string) {
    setMessage(t);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(""), 3500);
  }
  const [demo, setDemo] = useState(guest);

  function startDemo() {
    // Ignore any live refresh already in flight when switching decks.
    ++requestNumber.current;
    setDemo(true);
    setOrder([]);
    navigate("Pulse");
    setMessage("");
    setError("");
    setData({
      admin: false,
      name: "Guest",
      polls: seed(Date.now()).map((p) => ({
        ...p,
        counts: {},
        notes: [],
        mine: 0,
        choice: "",
        note: "",
        updated: 0,
        saved: "",
      })),
    });
  }
  async function api(body?: {
    action?: string;
    id?: string;
    save?: boolean;
    choice?: string;
    note?: string;
  }) {
    // Sample activity lives only in this tab. No demo request reaches the shared database.
    if (demo) {
      if (!body) return true;
      if (!["vote", "save"].includes(body.action || "")) return false;
      setData((prev) => ({
        ...prev,
        polls: prev.polls.map((p) =>
          p.id !== body.id
            ? p
            : body.action === "save"
              ? { ...p, saved: body.save ? p.id : "" }
              : {
                  ...p,
                  choice: body.choice || "",
                  note: body.note || "",
                  updated: Date.now(),
                },
        ),
      }));
      return true;
    }
    // A background refresh can finish after a vote. Only the newest reply wins.
    const n = ++requestNumber.current;
    if (body) {
      setBusy(true);
      setMessage("");
    }
    try {
      const d = await request("/api/pulse", body);
      if (n === requestNumber.current) {
        setData(d);
        setError("");
      }
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Connection interrupted");
      return false;
    } finally {
      if (body) setBusy(false);
    }
  }
  useEffect(() => {
    setLight(localStorage.mode === "light");
    setSeen(localStorage.seen || "");
    if (guest) startDemo();
    else api();
  }, []);
  useEffect(() => {
    if (demo || busy || out || drag[0] || drag[1]) return;
    const t = setInterval(() => {
      if (!document.hidden) api();
    }, 20000);
    return () => clearInterval(t);
  }, [demo, busy, out, drag]);
  const live = polls.filter(active),
    deck = live
      .filter((p) => !p.choice)
      .sort((a, b) => order.lastIndexOf(a.id) - order.lastIndexOf(b.id)),
    currentPoll = deck[0],
    last = live
      .filter((p) => p.choice)
      .sort((a, b) => b.updated - a.updated)[0];
  const selected = polls.find((p) => p.id === id),
    index = currentPoll ? categories.indexOf(currentPoll.category) : 0,
    Topic = topics[index] || MessagesSquare;
  const alerts = polls.map((p) => p.id + p.state).join();
  function open(p: Poll, m = "detail") {
    setSelectedId(p.id);
    setModal(m);
  }
  function navigate(s: string) {
    setPage(s);
    setModal("");
    setFilter("All");
    setSearch("");
    window.scrollTo(0, 0);
  }
  async function vote(p: Poll, choice: string, note = p.note || "") {
    if (await api({ action: "vote", id: p.id, choice, note })) {
      setModal("");
      setSelectedId(p.id);
      toast(choice ? choice + " recorded" : "Response removed");
    }
  }
  async function castVote(i: number) {
    if (!currentPoll || busy || out) return;
    setLeaving(true);
    setDrag([i === 1 ? 0 : (i - 1) * 650, i === 1 ? -850 : -40]);
    await new Promise((r) => setTimeout(r, 235));
    await vote(currentPoll, choices[i]);
    setLeaving(false);
    setDrag([0, 0]);
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") setModal("");
      if (!modal && page === "Pulse" && currentPoll) {
        const i = ["ArrowLeft", "ArrowUp", "ArrowRight"].indexOf(e.key);
        if (i >= 0 && !e.repeat) {
          e.preventDefault();
          castVote(i);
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
    direction =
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
              "a" +
              i +
              (p.choice === c || (main && direction === i) ? " chosen" : "")
            }
            onClick={() => (main ? castVote(i) : vote(p, c))}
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
              {p.category} · {time(p)} {p.choice && " · " + p.choice}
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
      <button
        className={page === s ? "on" : ""}
        key={s}
        onClick={() => navigate(s)}
      >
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
            "Proposal,Disagree,Neutral,Agree",
            ...polls.map((p) =>
              [
                '"' +
                  p.question.replace(/^[=+@-]/, "'$&").replaceAll('"', '""') +
                  '"',
                ...choices.map((c) => p.counts[c] || 0),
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
            (p.response || p.end <= Date.now())
          : page !== "Explore" || !["Pending", "Declined"].includes(p.state),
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
        <button className="brand" onClick={() => navigate("Pulse")}>
          <Brand />
        </button>
        <nav>{links}</nav>
        <div className="tools">
          <button
            title="Switch theme"
            onClick={() => {
              localStorage.mode = light ? "dark" : "light";
              setLight(!light);
            }}
          >
            {light ? <Moon /> : <Sun />}
          </button>
          <button
            title="Notifications"
            onClick={() => {
              setModal("Notifications");
              setSeen(alerts);
              localStorage.seen = alerts;
            }}
          >
            <Bell />
            {alerts !== seen && <i />}
          </button>
          {guest ? (
            <SignIn />
          ) : demo ? (
            <a href="/">Exit demo</a>
          ) : (
            <button
              title="Account and administration"
              className="avatar"
              onClick={() => setModal("Account")}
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
          )}
        </div>
      </header>
      {demo && (
        <div className="demoBar">
          <span>Demo · Votes stay in this tab</span>
          <button onClick={startDemo}>Reset</button>
        </div>
      )}
      {page === "Pulse" ? (
        <main>
          {currentPoll ? (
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
                <VoteCard
                  {...{
                    currentPoll,
                    index,
                    out,
                    direction,
                    x,
                    y,
                    busy,
                    start,
                    setDrag,
                    castVote,
                    Topic,
                    save,
                    open,
                  }}
                />
              </div>
              {buttons(currentPoll, true)}
              <div className="extra">
                <button onClick={() => open(currentPoll, "Suggestion")}>
                  <MessageSquare />
                  Suggest an alternative
                </button>
                <em />
                <button
                  onClick={() => {
                    setOrder([...order, currentPoll.id]);
                    if (deck.length === 1) navigate("Explore");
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
                    {live.length
                      ? "You can change your choices before voting closes."
                      : "No polls are open yet. Propose a change or try the sample deck."}
                  </p>
                  <button className="row" onClick={startDemo}>
                    {demo ? "Restart demo" : "Try sample deck"}
                  </button>
                  <button
                    className="primary"
                    onClick={() => navigate("Activity")}
                  >
                    Review votes
                  </button>{" "}
                  <button onClick={() => setModal("Raise an idea")}>
                    Raise an idea
                  </button>
                </>
              )}
            </section>
          )}
        </main>
      ) : (
        <Explore
          {...{
            page,
            csv,
            setModal,
            filter,
            setFilter,
            live,
            polls,
            admin,
            navigate,
            search,
            setSearch,
            rows,
            list,
          }}
        />
      )}
      {modal && (
        <div
          className="veil"
          onClick={(e) => e.currentTarget === e.target && setModal("")}
        >
          <section role="dialog" aria-modal="true">
            <button
              title="Close"
              className="close"
              onClick={() => setModal("")}
            >
              <X />
            </button>
            {modal === "Account" ? (
              <>
                <h2>My campus</h2>
                <p>
                  {name} · {admin ? "Owner" : "Member"}
                </p>
                <p>IIITDM Kancheepuram</p>
                <button className="row" onClick={startDemo}>
                  Try sample deck
                </button>
                <button
                  className="login"
                  onClick={async () => {
                    try {
                      await request("/api/auth/logout", {});
                      window.location.replace("/");
                    } catch {
                      toast("Sign out failed. Please retry.");
                    }
                  }}
                >
                  Sign out
                </button>
                <button
                  className="row"
                  onClick={() => setModal("Raise an idea")}
                >
                  Raise an idea <Plus />
                </button>
                {admin && (
                  <>
                    <button className="row" onClick={() => navigate("Admin")}>
                      Admin dashboard <ChartColumn />
                    </button>
                  </>
                )}
                <button
                  className="row"
                  onClick={() => {
                    navigate("Activity");
                    setFilter("Saved");
                  }}
                >
                  Saved polls <Bookmark />
                </button>
                <p>
                  Swipe left to disagree, up for neutral, or right to agree.
                  Votes are linked to your account. Admin reports show totals
                  and unattributed comments.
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
                {demo ? (
                  <>
                    <p>
                      Sign in to submit a proposal for administrator review.
                      Demo votes stay separate.
                    </p>
                    {guest ? (
                      <SignIn />
                    ) : (
                      <a className="login" href="/">
                        Return to campus
                      </a>
                    )}
                  </>
                ) : (
                  <CreatePollForm
                    {...{ api, navigate, admin, setFilter, toast, busy }}
                  />
                )}
              </>
            ) : (
              selected && (
                <PollDetails
                  key={selected.id + modal}
                  {...{
                    p: selected,
                    modal,
                    buttons,
                    save,
                    vote,
                    api,
                    setModal,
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
                  setModal("Suggestion");
                  setMessage("");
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
function SignIn() {
  return (
    <a className="login" href="/">
      Sign in
    </a>
  );
}
