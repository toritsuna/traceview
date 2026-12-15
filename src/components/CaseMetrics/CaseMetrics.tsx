import { memo } from "react";
import styles from "./CaseMetrics.module.css";
import ui from "../../ui.module.css";
import { Clock, Hand, Layers, GitFork } from "lucide-react";
import { time } from "../../domain/model";
type Props = {
  duration: number;
  hand: number;
  stepCount: number;
  rank: number;
  variantCount: number;
  frequency: number;
  caseCount: number;
};
export const CaseMetrics = memo(function CaseMetrics({
  duration,
  hand,
  stepCount,
  rank,
  variantCount,
  frequency,
  caseCount,
}: Props) {
  const metrics = [
    [Clock, "Case duration", time(duration)],
    [Hand, "Manual time", time(hand)],
    [Layers, "Steps", stepCount],
    [
      GitFork,
      `Variant ${rank} of ${variantCount}`,
      `${frequency} / ${caseCount} cases`,
    ],
  ] as const;
  return (
    <section className={styles.metrics}>
      {metrics.map(([Icon, label, value]) => (
        <article className={ui.panel} key={label}>
          <div className={ui.row}>
            <Icon className={ui.icon} />
            {label}
          </div>
          <b>{value}</b>
        </article>
      ))}
    </section>
  );
});
