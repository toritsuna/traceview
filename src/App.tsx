import { useState } from "react";
import {
  Activity,
  ArrowUp,
  ArrowDown,
  Download,
  RotateCcw,
  Plus,
  Trash2,
  Search,
  Mail,
  Sheet,
  Database,
  FileText,
  GitFork,
  Clock,
  Hand,
  Layers,
} from "lucide-react";
import {
  apps,
  demo,
  move,
  time,
  total,
  valid,
  variants,
  type Step,
} from "./model";
import { key, load } from "./storage";
const icons = { Outlook: Mail, Excel: Sheet, SAP: Database, Acrobat: FileText };
function Editor({
  step,
  save,
  remove,
}: {
  step: Step;
  save: (s: Step) => void;
  remove?: () => void;
}) {
  const [draft, set] = useState(step);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (valid(draft)) save({ ...draft, name: draft.name.trim() });
      }}
    >
      <label>
        Step name
        <input
          required
          maxLength={70}
          value={draft.name}
          onChange={(e) => set({ ...draft, name: e.target.value })}
        />
      </label>
      <label>
        Application
        <select
          value={draft.app}
          onChange={(e) =>
            set({ ...draft, app: e.target.value as Step["app"] })
          }
        >
          {apps.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
      </label>
      <label>
        Duration (seconds)
        <input
          type="number"
          required
          min={1}
          max={3600}
          value={draft.seconds || ""}
          onChange={(e) => set({ ...draft, seconds: Number(e.target.value) })}
        />
      </label>
      <label>
        Execution
        <select
          value={draft.manual ? "Manual" : "Automated"}
          onChange={(e) =>
            set({ ...draft, manual: e.target.value === "Manual" })
          }
        >
          <option>Manual</option>
          <option>Automated</option>
        </select>
      </label>
      <div className="row">
        <button className="primary" disabled={!valid(draft)}>
          Save step
        </button>
        {remove && (
          <button type="button" aria-label="Delete step" onClick={remove}>
            <Trash2 />
          </button>
        )}
      </div>
    </form>
  );
}
export default function App() {
  const [runs, setRuns] = useState(load);
  const [runId, choose] = useState(runs[0].id);
  const [selected, select] = useState(runs[0].steps[0].id);
  const [query, search] = useState("");
  const [app, filter] = useState("");
  const [manual, toggle] = useState(false);
  const [resetVersion, reset] = useState(0);
  const [warning, warn] = useState(false);
  const run = runs.find((r) => r.id === runId)!;
  const { steps } = run;
  const groups = variants(runs);
  const group = groups.find((g) => g.includes(run))!;
  const visible = steps.filter(
    (s) =>
      (!app || app === s.app) &&
      (!manual || s.manual) &&
      s.name.toLowerCase().includes(query.toLowerCase().trim()),
  );
  const current = visible.find((s) => s.id === selected) ?? visible[0];
  const filtered = visible.length !== steps.length;
  const duration = total(steps);
  const hand = total(steps.filter((s) => s.manual));
  function clear() {
    search("");
    filter("");
    toggle(false);
  }
  function persist(next: typeof runs) {
    setRuns(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      warn(false);
    } catch {
      warn(true);
    }
  }
  function update(next: Step[]) {
    persist(runs.map((r) => (r === run ? { ...run, steps: next } : r)));
  }
  function add() {
    const step: Step = {
      id: crypto.randomUUID(),
      app: "SAP",
      name: "New step",
      seconds: 10,
      manual: true,
    };
    update([...steps, step]);
    clear();
    select(step.id);
  }
  function download() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(run, null, 2)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = run.id + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <>
      <header>
        <div className="wrap row">
          <Activity className="logo" />
          <strong>Traceview</strong>
          <span className="crumb">/　Process explorer</span>
          <small>Demo workspace</small>
        </div>
      </header>
      <main className="wrap">
        <div className="row title">
          <div>
            <div className="eyebrow">ACCOUNTS PAYABLE</div>
            <h1>Invoice processing</h1>
          </div>
          <select
            aria-label="Case"
            value={runId}
            onChange={(e) => {
              choose(e.target.value);
              clear();
              select("");
            }}
          >
            {runs.map((r) => (
              <option key={r.id} value={r.id}>
                {r.id} · V{groups.findIndex((g) => g.includes(r)) + 1}
              </option>
            ))}
          </select>
          <button onClick={download}>
            <Download />
            Export JSON
          </button>
        </div>
        {warning && (
          <p role="alert">
            Storage unavailable. Changes last only until reload.
          </p>
        )}
        <section className="metrics">
          {[
            [Clock, "Case duration", time(duration)],
            [Hand, "Manual time", time(hand)],
            [Layers, "Steps", steps.length],
            [
              GitFork,
              "Variant " + (groups.indexOf(group) + 1) + " of " + groups.length,
              group.length + " / " + runs.length + " cases",
            ],
          ].map(([Icon, label, value]) => {
            const SymbolIcon = Icon as typeof Clock;
            return (
              <article key={String(label)}>
                <div className="row">
                  <SymbolIcon />
                  {String(label)}
                </div>
                <b>{String(value)}</b>
              </article>
            );
          })}
        </section>
        <div className="layout">
          <section className="panel">
            <div className="row heading">
              <h2>Event sequence</h2>
              <span>
                {visible.length} of {steps.length}
              </span>
              <button onClick={add}>
                <Plus />
                Add step
              </button>
            </div>
            <div className="row tools">
              <div className="search">
                <Search />
                <input
                  aria-label="Search steps"
                  placeholder="Search steps"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
              </div>
              <select
                aria-label="Filter application"
                value={app}
                onChange={(e) => filter(e.target.value)}
              >
                <option value="">All apps</option>
                {apps.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
              <button aria-pressed={manual} onClick={() => toggle(!manual)}>
                Manual only
              </button>
            </div>
            {filtered && (
              <div className="row note">
                Clear filters to reorder steps.
                <button onClick={clear}>Clear filters</button>
              </div>
            )}
            {!current && <p>No matching steps.</p>}
            <ol>
              {visible.map((s) => {
                const i = steps.indexOf(s),
                  Icon = icons[s.app];
                return (
                  <li key={s.id} className={s === current ? "active" : ""}>
                    <button
                      className="event"
                      aria-pressed={s === current}
                      onClick={() => select(s.id)}
                    >
                      <span className="number">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className={s.app + " tile"}>
                        <Icon />
                      </span>
                      <span className="name">
                        {s.name}
                        <small>
                          {s.app} · {s.manual ? "Manual" : "Automated"}
                        </small>
                      </span>
                      <span className="bar">
                        <span
                          style={{ width: (s.seconds / duration) * 100 + "%" }}
                        />
                      </span>
                      {time(s.seconds)}
                    </button>
                    <div className="arrows">
                      {[-1, 1].map((d) => (
                        <button
                          key={d}
                          disabled={filtered || !steps[i + d]}
                          aria-label={
                            "Move " + s.name + (d === 1 ? " down" : " up")
                          }
                          onClick={() => update(move(steps, i, d))}
                        >
                          {d === 1 ? <ArrowDown /> : <ArrowUp />}
                        </button>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
          <aside>
            <section className="panel">
              <div className="row heading">
                <h2>Step details</h2>
                {current && <span>#{steps.indexOf(current) + 1}</span>}
              </div>
              {current ? (
                <Editor
                  key={resetVersion + JSON.stringify(current)}
                  step={current}
                  save={(s) => {
                    update(steps.map((x) => (x === current ? s : x)));
                    select(s.id);
                    clear();
                  }}
                  remove={
                    steps.length > 1
                      ? () => {
                          if (confirm("Delete this step?"))
                            update(steps.filter((x) => x !== current));
                        }
                      : undefined
                  }
                />
              ) : (
                <p>Select a matching step to edit.</p>
              )}
            </section>
            <div className="insight">
              <strong>Manual workload</strong>
              <p>
                {Math.round((hand / duration) * 100)}% of this case is manual.{" "}
                {hand > 0 &&
                  "Review “" +
                    steps
                      .filter((s) => s.manual)
                      .sort((a, b) => b.seconds - a.seconds)[0].name +
                    "” first. It takes the most manual time."}
              </p>
            </div>
            <button
              onClick={() => {
                if (confirm("Reset all 24 cases and discard edits?")) {
                  persist(demo);
                  reset((v) => v + 1);
                  clear();
                  select("");
                }
              }}
            >
              <RotateCcw />
              Reset all cases
            </button>
          </aside>
        </div>
      </main>
    </>
  );
}
