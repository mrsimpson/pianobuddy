// The architecture in docs/arc42/ and the imports in src/ must tell the same story. Knows nothing about this app: every
// name comes from the model. A block may import a file of another block only if it `requires` an interface of that block
// with this `path`; and what it requires, it must import.
/// <reference types="node" />
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, posix } from "node:path";
import ts from "typescript";
import { expect, test } from "vite-plus/test";

interface Element {
  kind: string;
  id: string;
  path?: string;
  provider?: string;
  requires?: string[];
}

const ROOT = join(import.meta.dirname, "..");
const { elements } = JSON.parse(
  execFileSync("node", ["node_modules/@doctc/arc42/dist/cli.mjs", "get", "--format", "json"], {
    cwd: ROOT,
    encoding: "utf8",
    maxBuffer: 2 ** 26,
  }),
) as { elements: Element[] };

const lies = (file: string, path: string) => file === path || file.startsWith(`${path}/`);
const located = (kind: string) =>
  elements
    .filter((each): each is Element & { path: string } => each.kind === kind && each.path !== undefined)
    .filter((each) => lies(each.path, "src"));
const blocks = located("building-block").sort((a, b) => b.path.length - a.path.length);
const interfaces = located("interface");
/** The innermost block that holds a file. */
const blockOf = (file: string) => blocks.find((block) => lies(file, block.path));

const unclaimed = readFileSync(join(ROOT, ".arc42ignore"), "utf8")
  .split("\n")
  .filter((line) => line && !line.startsWith("#"));
const files = readdirSync(join(ROOT, "src"), { recursive: true, encoding: "utf8" })
  .map((file) => posix.join("src", file.replaceAll("\\", "/")))
  .filter((file) => /\.(ts|vue)$/.test(file) && !/\.test\.ts$/.test(file) && !unclaimed.includes(file));

/** The own files that a file imports, types included. */
function importsOf(file: string): string[] {
  const text = readFileSync(join(ROOT, file), "utf8");
  const code = file.endsWith(".vue")
    ? [...text.matchAll(/<script[^>]*>(.*?)<\/script>/gs)].map((match) => match[1]).join("\n")
    : text;
  return ts
    .preProcessFile(code)
    .importedFiles.filter(({ fileName }) => fileName.startsWith("."))
    .map(({ fileName }) => posix.join(posix.dirname(file), fileName));
}
const imports = files.flatMap((file) => importsOf(file).map((target) => ({ file, target })));
/** Those that leave their block. */
const crossing = imports.filter(({ file, target }) => blockOf(file) !== blockOf(target));

test("finds blocks, files and imports to compare", () => {
  expect(blocks.length).toBeGreaterThan(1);
  expect(crossing.length).toBeGreaterThan(1);
  expect(imports.filter(({ target }) => !existsSync(join(ROOT, target)))).toEqual([]);
});

test("every file of the code belongs to a block", () => {
  expect(files.filter((file) => !blockOf(file))).toEqual([]);
});

test("every import between blocks is a modelled relationship", () => {
  const unmodelled = crossing.flatMap(({ file, target }) => {
    const [from, to] = [blockOf(file), blockOf(target)];
    const offered = interfaces.filter((each) => each.provider === to?.id && lies(target, each.path));
    if (offered.some((each) => from?.requires?.includes(each.id))) return [];
    const missing = offered.length
      ? `${from?.id} does not require ${offered.map((each) => each.id).join(" or ")}`
      : `${to?.id} offers no interface with this path`;
    return [`${file} imports ${target}, but ${missing}`];
  });
  expect(unmodelled).toEqual([]);
});

test("every modelled relationship is an import", () => {
  const unused = blocks.flatMap((block) =>
    interfaces
      .filter((each) => block.requires?.includes(each.id))
      .filter((each) => !crossing.some(({ file, target }) => lies(file, block.path) && lies(target, each.path)))
      .map((each) => `${block.id} requires ${each.id}, but no file in ${block.path} imports ${each.path}`),
  );
  expect(unused).toEqual([]);
});

test("an interface lies inside the block that provides it", () => {
  const paths = new Map(blocks.map((block) => [block.id, block.path]));
  const outside = interfaces.filter((each) => !lies(each.path, paths.get(each.provider ?? "") ?? ""));
  expect(outside.map((each) => `${each.id}: ${each.path}`)).toEqual([]);
  expect(interfaces.filter((each) => !existsSync(join(ROOT, each.path))).map((each) => each.path)).toEqual([]);
});
