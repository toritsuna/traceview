import styles from "./EventSequence.module.css";
import ui from "../../ui.module.css";
import {
  Search,
  Plus,
  ArrowUp,
  ArrowDown,
  Mail,
  Sheet,
  Database,
  FileText,
} from "lucide-react";
import { apps, time, move, type Step } from "../../domain/model";
import type { Filters, VisibleStep } from "./filters";
const icons = { Outlook: Mail, Excel: Sheet, SAP: Database, Acrobat: FileText };

type Props = {
  steps: Step[];
  visible: VisibleStep[];
  current?: Step;
  duration: number;
  filters: Filters;
  onFilter: (next: Filters) => void;
  select: (id: string) => void;
  update: (steps: Step[]) => void;
  add: () => void;
  clear: () => void;
};
export function EventSequence({
  steps,
  visible,
  current,
  duration,
  filters,
  onFilter,
  select,
  update,
  add,
  clear,
}: Props) {
  const { query, app, manual } = filters;
  const filtered = visible.length !== steps.length;
  return (
    <section className={ui.panel}>
      <div className={ui.row + " " + ui.heading}>
        <h2>Event sequence</h2>
        <span>
          {visible.length} of {steps.length}
        </span>
        <button onClick={add}>
          <Plus />
          Add step
        </button>
      </div>
      <div className={ui.row + " " + styles.tools}>
        <div className={styles.search}>
          <Search />
          <input
            aria-label="Search steps"
            placeholder="Search steps"
            value={query}
            onChange={(e) => onFilter({ ...filters, query: e.target.value })}
          />
        </div>
        <select
          aria-label="Filter application"
          value={app}
          onChange={(e) => onFilter({ ...filters, app: e.target.value })}
        >
          <option value="">All apps</option>
          {apps.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
        <button
          aria-pressed={manual}
          onClick={() => onFilter({ ...filters, manual: !manual })}
        >
          Manual only
        </button>
      </div>
      {filtered && (
        <div className={ui.row + " " + styles.note}>
          Clear filters to reorder steps.
          <button onClick={clear}>Clear filters</button>
        </div>
      )}
      {!current && <p>No matching steps.</p>}
      <ol className={styles.list}>
        {visible.map(({ step: s, index: i }) => {
          const Icon = icons[s.app];
          return (
            <li key={s.id} className={s === current ? styles.active : ""}>
              <button
                className={styles.event}
                aria-pressed={s === current}
                onClick={() => select(s.id)}
              >
                <span className={styles.number}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className={styles[s.app.toLowerCase()] + " " + styles.tile}
                >
                  <Icon />
                </span>
                <span className={styles.name}>
                  {s.name}
                  <small>
                    {s.app} · {s.manual ? "Manual" : "Automated"}
                  </small>
                </span>
                <span className={styles.bar}>
                  <span style={{ width: (s.seconds / duration) * 100 + "%" }} />
                </span>
                {time(s.seconds)}
              </button>
              <div className={styles.arrows}>
                {[-1, 1].map((d) => (
                  <button
                    key={d}
                    disabled={filtered || !steps[i + d]}
                    aria-label={"Move " + s.name + (d === 1 ? " down" : " up")}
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
  );
}
