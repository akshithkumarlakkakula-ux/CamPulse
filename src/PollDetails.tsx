import { useState } from "react";
import { Bookmark } from "lucide-react";
import { Poll, choices, active, time, Glyph, Tradeoff } from "./pollUi";
export function PollDetails({
  p,
  modal,
  buttons,
  save,
  vote,
  api,
  setModal,
  busy,
}: {
  p: Poll;
  modal: string;
  buttons: (p: Poll, main?: boolean) => React.ReactNode;
  save: (p: Poll) => void;
  vote: (p: Poll, choice: string, note: string) => void;
  api: (body: object) => Promise<boolean>;
  setModal: (value: string) => void;
  busy: boolean;
}) {
  const manage = modal === "manage",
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

      {p.state === "Pending" && (
        <p>
          Only the author and administrator can see this proposal until
          approval. Voting will run for {p.duration} days.
        </p>
      )}
      {!["Pending", "Declined"].includes(p.state) && (manage || !active(p)) && (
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
                  if (await api({ action: "open", id: p.id })) setModal("");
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
                    setModal("");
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
                  setModal("");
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
                vote(
                  p,
                  choice,
                  String(new FormData(e.currentTarget).get("note") || ""),
                );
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
