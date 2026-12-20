import { test } from "node:test";
import assert from "node:assert/strict";
import { database } from "../backend/database.ts";
import { pulse } from "../backend/pulse.ts";
const submit = {
  action: "create",
  question: "Add a shuttle?",
  category: "Transport",
  days: 4,
  detail: "Weekends",
  tradeoff: "₹1,000 per term",
};
function setup() {
  const db = database(":memory:");
  const act = (userId: string, b?: object) =>
    pulse(db, { userId, displayName: userId }, userId === "owner", b);
  const list = async (user: string) => (await act(user).json()).polls as any[];
  return { act, list };
}
test("All seven sample proposals explain a cost", async () => {
  const { list } = setup();
  const p = await list("a");
  assert.equal(p.length, 7);
  assert.ok(p.every((x) => x.tradeoff.trim()));
});
test("Require a meaningful trade-off", () => {
  const { act } = setup();
  assert.equal(act("a", { ...submit, tradeoff: "  " }).status, 400);
});
test("Pending submissions are private and cannot receive votes", async () => {
  const { act, list } = setup();
  act("a", { ...submit, official: true });
  const p = (await list("a"))[0];
  assert.equal(p.state, "Pending");
  assert.equal((await list("b")).length, 7);
  assert.equal(
    act("a", { action: "vote", id: p.id, choice: "Agree" }).status,
    400,
  );
  assert.equal(act("a", { action: "open", id: p.id }).status, 403);
  assert.equal(
    act("owner", {
      action: "decide",
      id: p.id,
      state: "Approved",
      response: "ok",
    }).status,
    400,
  );
});
test("Approval starts a new voting period and changes replace a vote", async () => {
  const { act, list } = setup();
  act("owner", submit);
  const { id, state } = (await list("owner"))[0];
  assert.equal(state, "Pending");
  const now = Date.now();
  assert.equal(act("owner", { action: "open", id }).status, 200);
  const p = (await list("b")).find((x) => x.id === id);
  assert.ok(p.end >= now + 4 * 86400000);
  for (const choice of ["Agree", "Disagree"])
    assert.equal(act("b", { action: "vote", id, choice }).status, 200);
  assert.deepEqual((await list("owner")).find((x) => x.id === id).counts, {
    Disagree: 1,
  });
  assert.deepEqual((await list("b")).find((x) => x.id === id).counts, {});
});
test("Declines stay private and require a reason", async () => {
  const { act, list } = setup();
  act("a", submit);
  const { id } = (await list("owner"))[0];
  assert.equal(act("owner", { action: "decline", id }).status, 400);
  act("owner", { action: "decline", id, response: "Please itemise the cost." });
  assert.equal((await list("a")).find((x) => x.id === id).state, "Declined");
  assert.equal((await list("b")).length, 7);
});
