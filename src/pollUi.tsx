import { MessagesSquare, Sparkles, MoveLeft, MoveRight } from "lucide-react";
import { day } from "./sample";
const choices = ["Disagree", "Neutral", "Agree"];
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
  if (i === 7 || i < 0)
    return (
      <div className="misc">
        <MessagesSquare />
        <Sparkles />
      </div>
    );
  return i === 0 ? (
    <div className="doors">
      <img src="/doors.webp" alt="Two hostel rooms and a suitcase" />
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

export { choices, type Poll, active, time, Glyph, Tradeoff, Art };
