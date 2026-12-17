import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import ts from "typescript";
import test from "node:test";

const source = await readFile(new URL("../src/lib/content/connection.ts", import.meta.url), "utf8");
function probe({ configured = true, tableError, bucketPublic = true, bucketError = false, throws = false } = {}) {
  let requests = 0;
  const exports = {};
  vm.runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, {
    exports,
    process: { env: configured ? { NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "private-test-value" } : {} },
    require(id) {
      if (id === "server-only") return {};
      if (id === "@supabase/supabase-js") return { createClient() {
        if (throws) throw Error("Private server diagnostics must not reach the page");
        return {
          from(name) { return { select() { return { async limit() { requests++; return { error: name === tableError ? { message: "private server diagnostic" } : null }; } }; } }; },
          storage: { async getBucket() { requests++; return { data: { public: bucketPublic }, error: bucketError ? {} : null }; } },
        };
      } };
      throw Error(`Unexpected dependency: ${id}`);
    },
  });
  return { run: exports.checkSupabaseConnection, requests: () => requests };
}

test("missing Supabase credentials never report connected or make external requests", async () => {
  const check = probe({ configured: false });
  assert.equal((await check.run()).state, "not-configured");
  assert.equal(check.requests(), 0);
});
test("connected requires every database table and the public image bucket", async () => {
  const check = probe();
  const result = await check.run();
  assert.equal(result.state, "connected");
  assert.equal(result.checks.length, 5);
  assert.equal(check.requests(), 5);
});
test("a missing managed table cannot produce a false healthy result", async () => {
  const result = await probe({ tableError: "review_invitations" }).run();
  assert.equal(result.state, "error");
  assert.equal(result.checks.find(c => c.name === "review_invitations").ok, false);
  assert.ok(!JSON.stringify(result).includes("private server diagnostic"));
});
test("missing or private gallery storage fails the connection check", async () => {
  assert.equal((await probe({ bucketPublic: false }).run()).state, "error");
  assert.equal((await probe({ bucketError: true }).run()).state, "error");
});
test("invalid configuration fails safely without exposing server diagnostics or keys", async () => {
  const result = await probe({ throws: true }).run();
  assert.equal(result.state, "error");
  assert.ok(!JSON.stringify(result).includes("private-test-value"));
  assert.ok(!JSON.stringify(result).includes("Private server diagnostics"));
});
