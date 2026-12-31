import { Admin } from "./Admin";
import { Plus, ChartColumn, Download } from "lucide-react";
import { categories } from "./sample";
import { Poll, active } from "./pollUi";
type Update = (value: string) => void;
export function Explore({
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
}: {
  page: string;
  csv: () => void;
  setModal: Update;
  filter: string;
  setFilter: Update;
  live: Poll[];
  polls: Poll[];
  admin: boolean;
  navigate: Update;
  search: string;
  setSearch: Update;
  rows: (p: Poll[]) => React.ReactNode;
  list: Poll[];
}) {
  return (
    <section>
      <div className="title">
        <h2>{page}</h2>
        {page === "Admin" ? (
          <button onClick={csv}>
            <Download /> CSV
          </button>
        ) : page === "Explore" ? (
          <button className="primary" onClick={() => setModal("Create poll")}>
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
              onClick={() => setFilter(s)}
            >
              {s === "All" ? "My votes" : s}
            </button>
          ))}
        </div>
      ) : (
        <>
          {page === "Admin" && <Admin live={live} polls={polls} />}
          <div className="tabs">
            {page === "Admin" && (
              <button
                className="primary"
                onClick={() => setModal("Create poll")}
              >
                <Plus />
                Create poll
              </button>
            )}
            {page === "Admin" && (
              <button onClick={() => setFilter("Pending")}>
                Review pending
              </button>
            )}
            {admin && page === "Explore" && (
              <button onClick={() => navigate("Admin")}>
                <ChartColumn />
                Admin
              </button>
            )}
          </div>
          <div className="tabs">
            <input
              placeholder="Search proposals"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              aria-label="Filter proposals"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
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
  );
}
