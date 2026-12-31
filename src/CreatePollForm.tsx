import { categories } from "./sample";
type Update = (value: string) => void;
export function CreatePollForm({
  api,
  navigate,
  admin,
  setFilter,
  toast,
  busy,
}: {
  api: (body: object) => Promise<boolean>;
  navigate: Update;
  admin: boolean;
  setFilter: Update;
  toast: Update;
  busy: boolean;
}) {
  return (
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
          navigate(admin ? "Admin" : "Activity");
          setFilter(admin ? "Pending" : "My ideas");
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
        <select name="category" defaultValue="Miscellaneous">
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
  );
}
