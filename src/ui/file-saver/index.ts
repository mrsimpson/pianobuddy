// Hands a file to the learner. It goes nowhere else.
import { onMounted } from "vue";

type SaveFile = (name: string, content: string) => Promise<void>;

/** For the setup of a component. Call the result from a click: browsers refuse downloads and the share sheet otherwise. */
export function useFileSaver(): SaveFile {
  let save: SaveFile | undefined;
  onMounted(() => {
    const { navigator, document } = window;
    // an app on the home screen has no downloads list; there the share sheet offers "save to files"
    const shares = matchMedia("(display-mode: standalone)").matches;
    save = async (name, content) => {
      const file = new File([content], name, { type: "application/json" });
      if (shares && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] }).catch(() => undefined); // the learner closed the sheet
        return;
      }
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    };
  });
  return async (name, content) => save?.(name, content);
}

/** A recording as text, so that it fits into one file with the notes about it. */
export function asText(recording: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("the recording cannot be read"));
    reader.readAsDataURL(recording);
  });
}
