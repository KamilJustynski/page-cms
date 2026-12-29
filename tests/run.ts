import "dotenv/config";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

// Testy zapisują i usuwają dane, więc działają na osobnej bazie obok roboczej.
// `migrate deploy` tworzy ją przy pierwszym uruchomieniu.
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL must be set");
const url = new URL(process.env.DATABASE_URL);
url.pathname = `${url.pathname}_test`;
const uploads = mkdtempSync(path.join(tmpdir(), "page-cms-test-"));
process.on("exit", () => rmSync(uploads, { recursive: true }));
const env = {
  ...process.env,
  DATABASE_URL: url.href,
  UPLOADS_DIR: uploads,
};

for (const args of [
  ["prisma", "migrate", "deploy"],
  ["tsx", "--test", "tests/*.test.ts"],
]) {
  const { status } = spawnSync("npx", args, { env, stdio: "inherit" });
  if (status !== 0) process.exit(status ?? 1);
}
