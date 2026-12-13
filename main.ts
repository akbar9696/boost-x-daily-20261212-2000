// Copper Envelope Ledger — hands the four quote-post addresses to the house.
// The posts themselves are the entry; this program only mirrors POSTS.json
// into the output folder, byte for byte, on every run.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR ?? here;
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const source = join(botDir, "POSTS.json");
const parsed = JSON.parse(readFileSync(source, "utf8")) as { posts?: unknown };
if (!Array.isArray(parsed.posts) || parsed.posts.length < 1 || parsed.posts.length > 4) {
  throw new Error("POSTS.json must list between one and four post addresses");
}
const seen = new Set<string>();
for (const address of parsed.posts) {
  if (typeof address !== "string" || !/^https:\/\/(x|twitter)\.com\/[^/]+\/status\/\d+$/.test(address)) {
    throw new Error(`not an X post address: ${String(address)}`);
  }
  if (seen.has(address)) throw new Error(`duplicate post address: ${address}`);
  seen.add(address);
}

if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, "POSTS.json"));
console.log(`mirrored ${parsed.posts.length} post address(es) to ${outDir}`);
