import type { Run } from "../../domain/model";
export function download(run: Run) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(run, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = run.id + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
