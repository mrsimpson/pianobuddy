// Adapter: keeps progress on the device, in the platform's small storage.
import { createStorage } from "@lernapps/tooling/storage";
import { APP, isProgress, NO_PROGRESS, type Progress } from "../../core/progress/index.ts";

const KEY = "progress";

export function createProgressStore() {
  const storage = createStorage(APP);
  return {
    load: (): Progress => storage.load(KEY, isProgress) ?? NO_PROGRESS,
    /** False if the browser keeps nothing. */
    save: (progress: Progress): boolean => storage.save(KEY, progress),
  };
}
