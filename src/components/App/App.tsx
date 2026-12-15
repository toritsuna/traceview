import styles from "./App.module.css";
import ui from "../../ui.module.css";
import { useState, useMemo, useCallback } from "react";
import { Activity, Download, RotateCcw } from "lucide-react";
import {
  demo,
  total,
  variantIndex,
  moveById,
  type Step,
} from "../../domain/model";
import { load, key } from "../../domain/storage";
import { CaseMetrics } from "../CaseMetrics/CaseMetrics";
import { EventSequence } from "../EventSequence/EventSequence";
import { emptyFilters, filterSteps } from "../EventSequence/filters";
import { StepEditor } from "../StepEditor/StepEditor";
import { download } from "./download";
export default function App() {
  const [runs, setRuns] = useState(load);
  const [runId, choose] = useState(runs[0].id);
  const [selected, select] = useState(runs[0].steps[0].id);
  const [filters, setFilters] = useState(emptyFilters);
  const [resetVersion, reset] = useState(0);
  const [warning, warn] = useState(false);
  const run = runs.find((r) => r.id === runId)!;
  const { steps } = run;
  const { byId, variantCount } = useMemo(() => variantIndex(runs), [runs]);
  const stats = byId.get(runId)!;
  const visible = useMemo(() => filterSteps(steps, filters), [steps, filters]);
  const current = (
    visible.find(({ step }) => step.id === selected) ?? visible[0]
  )?.step;
  const duration = total(steps);
  const hand = total(steps.filter((s) => s.manual));
  const clear = useCallback(() => setFilters(emptyFilters), []);
  const persist = useCallback((next: typeof runs) => {
    setRuns(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      warn(false);
    } catch {
      warn(true);
    }
  }, []);
  const update = useCallback(
    (next: Step[]) => {
      persist(runs.map((r) => (r === run ? { ...run, steps: next } : r)));
    },
    [runs, run, persist],
  );
  const onMove = useCallback(
    (id: string, direction: -1 | 1) => {
      const next = moveById(steps, id, direction);
      if (next !== steps) update(next);
    },
    [steps, update],
  );
  const add = useCallback(() => {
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
  }, [steps, update, clear]);
  return (
    <div className={styles.root}>
      <header>
        <div className={styles.wrap + " " + ui.row}>
          <Activity className={styles.logo} />
          <strong>Traceview</strong>
          <span className={styles.crumb}>/ Process explorer</span>
          <small>Demo workspace</small>
        </div>
      </header>
      <main className={styles.wrap}>
        <div className={ui.row + " " + styles.title}>
          <div>
            <div className={styles.eyebrow}>ACCOUNTS PAYABLE</div>
            <h1>Invoice processing</h1>
          </div>
          <select
            className={ui.control}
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
                {r.id} · V{byId.get(r.id)!.rank}
              </option>
            ))}
          </select>
          <button className={ui.control} onClick={() => download(run)}>
            <Download className={ui.icon} />
            Export JSON
          </button>
        </div>
        {warning && (
          <p role="alert">
            Storage unavailable. Changes last only until reload.
          </p>
        )}
        <CaseMetrics
          duration={duration}
          hand={hand}
          stepCount={steps.length}
          rank={stats.rank}
          frequency={stats.frequency}
          variantCount={variantCount}
          caseCount={runs.length}
        />
        <div className={styles.layout}>
          <EventSequence
            stepCount={steps.length}
            visible={visible}
            currentId={current?.id}
            duration={duration}
            filters={filters}
            onFilter={setFilters}
            select={select}
            onMove={onMove}
            add={add}
            clear={clear}
          />
          <aside>
            <section className={ui.panel}>
              <div className={ui.row + " " + ui.heading}>
                <h2>Step details</h2>
                {current && <span>#{steps.indexOf(current) + 1}</span>}
              </div>
              {current ? (
                <StepEditor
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
            <div className={styles.insight}>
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
              className={ui.control}
              onClick={() => {
                if (confirm("Reset all 24 cases and discard edits?")) {
                  persist(demo);
                  reset((v) => v + 1);
                  clear();
                  select("");
                }
              }}
            >
              <RotateCcw className={ui.icon} />
              Reset all cases
            </button>
          </aside>
        </div>
      </main>
    </div>
  );
}
