import { seed, categories, day } from "../src/sample.ts";
import type { DatabaseSync } from "node:sqlite";
const reject = (message: string, status = 400) =>
  Response.json({ message }, { status });

export function pulse(
  db: DatabaseSync,
  me: { userId: string; displayName: string },
  admin: boolean,
  b?: any,
) {
  const user = me.userId,
    now = Date.now();
  const sql = (q: string, ...args: any[]) => {
    const stmt = db.prepare(q);
    return {
      first: () => stmt.get(...args) as any,
      all: () => ({ results: stmt.all(...args) as any[] }),
      run: () => stmt.run(...args),
    };
  };
  if (!sql("SELECT id FROM polls WHERE id='v2sample0'").first()) {
    for (const p of seed(now))
      sql(
        "INSERT OR IGNORE INTO polls(id,question,detail,category,end,state,response,author,tradeoff,duration) VALUES(?,?,?,?,?,?,?,?,?,?)",
        ...Object.values(p),
      ).run();
  }
  if (b) {
    const str = (v: any, n = 400) =>
      typeof v === "string" ? v.trim().slice(0, n) : "";
    const { action, id } = b;
    if (action === "create") {
      const q = str(b.question, 110),
        detail = str(b.detail, 650),
        tradeoff = str(b.tradeoff, 115);
      if (
        !q ||
        !detail ||
        !tradeoff ||
        !categories.includes(b.category) ||
        !Number.isInteger(b.days) ||
        b.days < 1 ||
        b.days > 90
      )
        return reject("Complete the proposal and set 1–90 days.");
      sql(
        "INSERT INTO polls (id,question,detail,category,end,state,response,author,tradeoff,duration) VALUES(?,?,?,?,?,?,?,?,?,?)",
        crypto.randomUUID(),
        q,
        detail,
        b.category,
        now + day * b.days,
        "Pending",
        "",
        user,
        tradeoff,
        b.days,
      ).run();
    } else {
      const p = sql("SELECT * FROM polls WHERE id=?", str(id)).first();
      if (!p) return reject("Proposal unavailable");
      if (
        ["Pending", "Declined"].includes(p.state) &&
        !admin &&
        p.author !== user
      )
        return reject("Private submission", 403);
      if (action === "save")
        sql(
          b.save
            ? "INSERT OR IGNORE INTO saves VALUES(?,?)"
            : "DELETE FROM saves WHERE poll=? AND member=?",
          id,
          user,
        ).run();
      else if (action === "vote") {
        if (p.end <= now || !["Open", "Idea"].includes(p.state))
          return reject("Voting is closed.");
        if (!b.choice)
          sql("DELETE FROM votes WHERE poll=? AND member=?", id, user).run();
        else {
          if (
            !(
              p.state === "Idea"
                ? ["Endorse"]
                : ["Agree", "Neutral", "Disagree"]
            ).includes(b.choice)
          )
            return reject("Invalid choice");
          sql(
            "INSERT INTO votes SELECT id,?,?,?,? FROM polls WHERE id=? AND state=? AND end>? ON CONFLICT(poll,member) DO UPDATE SET choice=excluded.choice,note=excluded.note,updated=excluded.updated",
            user,
            b.choice,
            str(b.note),
            now,
            id,
            p.state,
            now,
          ).run();
        }
      } else if (!admin) return reject("Owner access required", 403);
      else if (action === "open" && ["Pending", "Idea"].includes(p.state)) {
        const cost = p.tradeoff || str(b.tradeoff, 115);
        if (!cost) return reject("A trade-off is required.");
        const r = sql(
          "UPDATE polls SET state='Open',end=?,tradeoff=? WHERE id=? AND state=?",
          now + (p.duration || 7) * day,
          cost,
          id,
          p.state,
        ).run();
        if (!r.changes) return reject("Already reviewed", 409);
      } else if (
        action === "decline" &&
        p.state === "Pending" &&
        str(b.response)
      ) {
        const r = sql(
          "UPDATE polls SET state='Declined',response=?,end=? WHERE id=? AND state='Pending'",
          str(b.response),
          now,
          id,
        ).run();
        if (!r.changes) return reject("Already reviewed", 409);
      } else if (
        action === "decide" &&
        p.state === "Open" &&
        ["Approved", "Modified", "Rejected"].includes(b.state) &&
        str(b.response)
      )
        sql(
          "UPDATE polls SET state=?,response=?,end=? WHERE id=?",
          b.state,
          str(b.response),
          now,
          id,
        ).run();
      else return reject("Invalid action");
    }
  }
  const { results } = sql(
    `SELECT p.id,question,detail,tradeoff,duration,category,end,state,response, author=? as mine,
 v.choice,v.note,v.updated, s.poll as saved FROM polls p
 LEFT JOIN votes v ON p.id=v.poll AND v.member=? AND (v.choice!='Endorse' OR state='Idea')
 LEFT JOIN saves s ON p.id=s.poll AND s.member=? WHERE (p.state NOT IN ('Pending','Declined') OR p.author=? OR ?=1)
 AND (p.author!='sample' OR p.id NOT LIKE 'sample%' OR v.choice IS NOT NULL OR s.poll IS NOT NULL)
 ORDER BY CASE WHEN state='Pending' THEN 0 ELSE 1 END,p.rowid`,
    user,
    user,
    user,
    user,
    Number(admin),
  ).all();
  const counts = sql(
    "SELECT poll,choice,count(*) n FROM votes GROUP BY poll,choice",
  ).all().results;
  const notes = admin
    ? sql("SELECT poll,note FROM votes WHERE note!='' ORDER BY random()").all()
        .results
    : [];
  for (const p of results) {
    p.counts = Object.fromEntries(
      counts
        .filter(
          (x) =>
            x.poll === p.id &&
            (x.choice === "Endorse" || admin || p.end <= now),
        )
        .map((x) => [x.choice, x.n]),
    );
    p.notes = notes.filter((x) => x.poll === p.id).map((x) => x.note);
  }
  return Response.json(
    { polls: results, admin, name: me.displayName },
    { headers: { "Cache-Control": "no-store" } },
  );
}
