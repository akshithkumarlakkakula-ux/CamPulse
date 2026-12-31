import { Layers, Bookmark, Clock3, ChevronRight } from "lucide-react";
import { choices, Poll, time, Tradeoff, Art } from "./pollUi";
export function VoteCard({
  cur,
  index,
  out,
  dir,
  x,
  y,
  busy,
  start,
  move,
  cast,
  Topic,
  save,
  open,
}: {
  cur: Poll;
  index: number;
  out: boolean;
  dir: number;
  x: number;
  y: number;
  busy: boolean;
  start: React.RefObject<number[]>;
  move: (a: number[]) => void;
  cast: (i: number) => void;
  Topic: typeof Layers;
  save: (p: Poll) => void;
  open: (p: Poll) => void;
}) {
  return (
    <article
      key={cur.id}
      className={
        "card tone" +
        index +
        (out ? " out" : "") +
        (dir !== 1 && Math.abs(x) > 10 ? (x > 0 ? " warm" : " cool") : "")
      }
      style={{
        transform:
          "translate(" + x + "px," + y + "px) rotate(" + x / 15 + "deg)",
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
      <h1 className={cur.question.length > 78 ? "long" : ""}>{cur.question}</h1>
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
  );
}
