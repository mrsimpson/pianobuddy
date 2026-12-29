// Knows the supported formats. A new one needs an adapter and a line here.
import { readAbc } from "./abc-reader.ts";
import type { NotationReader } from "./notation-reader.ts";

export const READERS: Readonly<Record<string, NotationReader>> = { ".abc": readAbc };
