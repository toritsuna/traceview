import styles from "./CaseMetrics.module.css";
import ui from "../../ui.module.css";
import { Clock, Hand, Layers, GitFork } from "lucide-react";
import { time, type Run } from "../../domain/model";
type Props = {
  duration: number;
  hand: number;
  run: Run;
  groups: Run[][];
  caseCount: number;
};
export function CaseMetrics({ duration, hand, run, groups, caseCount }: Props) {
  const group = groups.find((g) => g.includes(run))!;
  const metrics = [
    [Clock, "Case duration", time(duration)],
    [Hand, "Manual time", time(hand)],
    [Layers, "Steps", run.steps.length],
    [
      GitFork,
      `Variant ${groups.indexOf(group) + 1} of ${groups.length}`,
      `${group.length} / ${caseCount} cases`,
    ],
  ] as const;
  return (
    <section className={styles.metrics}>
      {metrics.map(([Icon, label, value]) => (
        <article className={ui.panel} key={label}>
          <div className={ui.row}>
            <Icon />
            {label}
          </div>
          <b>{value}</b>
        </article>
      ))}
    </section>
  );
}
