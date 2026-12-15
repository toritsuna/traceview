import { memo } from "react";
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
import { apps, time } from "../../domain/model";
import type { Filters, VisibleStep } from "./filters";
const icons = { Outlook: Mail, Excel: Sheet, SAP: Database, Acrobat: FileText };

type Props = {
  stepCount: number;
  visible: VisibleStep[];
  currentId?: string;
  duration: number;
  filters: Filters;
  onFilter: (next: Filters) => void;
  select: (id: string) => void;
  onMove: (id: string, direction: -1 | 1) => void;
  add: () => void;
  clear: () => void;
};
export const EventSequence = memo(function EventSequence({
  stepCount,
  visible,
  currentId,
  duration,
  filters,
  onFilter,
  select,
  onMove,
  add,
  clear,
}: Props) {
  const { query, app, manual } = filters;
  const filtered = visible.length !== stepCount;
  return (
    <section className={ui.panel}>
      <div className={ui.row + " " + ui.heading}>
        <h2>Event sequence</h2>
        <span>
          {visible.length} of {stepCount}
        </span>
        <button className={ui.control} onClick={add}>
          <Plus className={ui.icon} />
          Add step
        </button>
      </div>
      <div className={ui.row + " " + styles.tools}>
        <div className={styles.search}>
          <Search className={ui.icon} />
          <input
            className={ui.control}
            aria-label="Search steps"
            placeholder="Search steps"
            value={query}
            onChange={(e) => onFilter({ ...filters, query: e.target.value })}
          />
        </div>
        <select
          className={ui.control}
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
          className={ui.control}
          aria-pressed={manual}
          onClick={() => onFilter({ ...filters, manual: !manual })}
        >
          Manual only
        </button>
      </div>
      {filtered && (
        <div className={ui.row + " " + styles.note}>
          Clear filters to reorder steps.
          <button className={ui.control} onClick={clear}>
            Clear filters
          </button>
        </div>
      )}
      {visible.length === 0 && <p>No matching steps.</p>}
      <ol className={styles.list}>
        {visible.map(({ step: s, index: i }) => {
          const Icon = icons[s.app];
          return (
            <li key={s.id} className={s.id === currentId ? styles.active : ""}>
              <button
                className={ui.control + " " + styles.event}
                aria-pressed={s.id === currentId}
                onClick={() => select(s.id)}
              >
                <span className={styles.number}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className={styles[s.app.toLowerCase()] + " " + styles.tile}
                >
                  <Icon className={ui.icon} />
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
                {([-1, 1] as const).map((d) => (
                  <button
                    className={ui.control}
                    key={d}
                    disabled={filtered || i + d < 0 || i + d >= stepCount}
                    aria-label={"Move " + s.name + (d === 1 ? " down" : " up")}
                    onClick={() => onMove(s.id, d)}
                  >
                    {d === 1 ? (
                      <ArrowDown className={ui.icon} />
                    ) : (
                      <ArrowUp className={ui.icon} />
                    )}
                  </button>
                ))}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
});
