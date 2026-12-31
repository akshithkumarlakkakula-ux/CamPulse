import { Layers, Bookmark, Clock3, ChevronRight } from "lucide-react";
import { choices, Poll, time, Tradeoff, Art } from "./pollUi";
export function VoteCard({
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
}: {
  currentPoll: Poll;
  index: number;
  out: boolean;
  direction: number;
  x: number;
  y: number;
  busy: boolean;
  start: React.RefObject<number[]>;
  setDrag: (a: number[]) => void;
  castVote: (i: number) => void;
  Topic: typeof Layers;
  save: (p: Poll) => void;
  open: (p: Poll) => void;
}) {
  return (
    <article
      key={currentPoll.id}
      className={
        "card tone" +
        index +
        (out ? " out" : "") +
        (direction !== 1 && Math.abs(x) > 10 ? (x > 0 ? " warm" : " cool") : "")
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
          setDrag([
            e.clientX - start.current[0],
            Math.min(0, e.clientY - start.current[1]),
          ]);
      }}
      onPointerCancel={() => {
        start.current = [];
        setDrag([0, 0]);
      }}
      onPointerUp={(e) => {
        if (!start.current.length || !e.isPrimary) return;
        start.current = [];
        direction === -1 ? setDrag([0, 0]) : castVote(direction);
      }}
    >
      <div className="tag">
        <Topic />
        {currentPoll.category}
        {index === 0 ? " Life" : ""}
      </div>
      <button
        className="bookmark"
        title={currentPoll.saved ? "Remove bookmark" : "Bookmark"}
        onClick={() => save(currentPoll)}
      >
        <Bookmark fill={currentPoll.saved ? "currentColor" : "none"} />
      </button>
      <h1 className={currentPoll.question.length > 78 ? "long" : ""}>
        {currentPoll.question}
      </h1>
      <div className="art">
        <Art i={index} />
      </div>
      <Tradeoff text={currentPoll.tradeoff} />
      <div className="foot">
        <span>
          <Clock3 />
          {time(currentPoll)}
        </span>
        <button onClick={() => open(currentPoll)}>
          View details <ChevronRight />
        </button>
      </div>
      {direction !== -1 && (
        <strong className={"stamp a" + direction}>{choices[direction]}</strong>
      )}
    </article>
  );
}
