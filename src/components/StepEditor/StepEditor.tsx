import styles from "./StepEditor.module.css";
import ui from "../../ui.module.css";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { apps, valid, type Step } from "../../domain/model";
export function StepEditor({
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
      className={styles.form}
      onSubmit={(e) => {
        e.preventDefault();
        if (valid(draft)) save({ ...draft, name: draft.name.trim() });
      }}
    >
      <label>
        Step name
        <input
          className={ui.control}
          required
          maxLength={70}
          value={draft.name}
          onChange={(e) => set({ ...draft, name: e.target.value })}
        />
      </label>
      <label>
        Application
        <select
          className={ui.control}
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
          className={ui.control}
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
          className={ui.control}
          value={draft.manual ? "Manual" : "Automated"}
          onChange={(e) =>
            set({ ...draft, manual: e.target.value === "Manual" })
          }
        >
          <option>Manual</option>
          <option>Automated</option>
        </select>
      </label>
      <div className={ui.row}>
        <button
          className={ui.control + " " + styles.primary}
          disabled={!valid(draft)}
        >
          Save step
        </button>
        {remove && (
          <button
            className={ui.control}
            type="button"
            aria-label="Delete step"
            onClick={remove}
          >
            <Trash2 className={ui.icon} />
          </button>
        )}
      </div>
    </form>
  );
}
