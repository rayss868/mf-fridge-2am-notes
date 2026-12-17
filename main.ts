import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

// Entry builder for make.fun: reads entry.txt, writes the line to /output/entry.txt.
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const ENTRY_TXT = path.join(ROOT, "entry.txt");
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const OUT_TXT = path.join(OUT_DIR, "entry.txt");
const CAP = 180;

function fail(msg: string): never {
  console.error(msg);
  process.exit(1);
}

function loadEntry(file: string): string {
  // (a) missing file fails
  if (!fs.existsSync(file)) fail(`missing entry file: ${file}`);
  const raw = fs.readFileSync(file, "utf8");
  // (b) whitespace only fails
  if (!/\S/.test(raw)) fail("entry file holds only whitespace");
  // (c) the line is the text minus its trailing newline
  const line = raw.replace(/\r?\n$/, "").trimEnd();
  // over the cap fails
  if (line.length > CAP) fail(`entry is ${line.length} characters; cap is ${CAP}`);
  return line;
}

function writeOut(target: string, line: string): number {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, line + "\n", "utf8");
  return Buffer.byteLength(line, "utf8");
}

function main(): void {
  const line = loadEntry(ENTRY_TXT);
  const bytes = writeOut(OUT_TXT, line);
  console.log(`${bytes} byte(s) written to ${OUT_TXT}: ${line}`);
}

main();
