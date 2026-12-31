import { choices, Poll } from "./pollUi";
export function Admin({ live, polls }: { live: Poll[]; polls: Poll[] }) {
  return (
    <p>
      {live.length} active polls ·{" "}
      {polls.reduce(
        (sum, p) => sum + choices.reduce((n, c) => n + (p.counts[c] || 0), 0),
        0,
      )}{" "}
      votes · {polls.filter((p) => p.state === "Pending").length} pending
    </p>
  );
}
