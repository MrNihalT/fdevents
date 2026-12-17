import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import ts from "typescript";
import test from "node:test";

async function load(file, dependencies = {}, globals = {}) {
  const source = await readFile(new URL(`../${file}`, import.meta.url), "utf8");
  const exports = {};
  vm.runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, {
    exports, URL, Error, AbortSignal, process: { env: {} }, ...globals,
    require: id => { if (id in dependencies) return dependencies[id]; throw Error(`Unexpected import: ${id}`); },
  });
  return exports;
}
const links = await load("src/lib/content/video-links.ts");

test("URL-only admin submission saves a canonical link and rejects duplicates, invalid hosts and unauthenticated writes", async () => {
  const saved = [];
  let signedIn = true;
  const actions = await load("src/app/admin/managed-actions.ts", {
    "node:crypto": { randomUUID: () => "reel-id" },
    "next/cache": { updateTag() {}, revalidatePath() {} },
    "@/lib/auth": { isAdmin: async () => signedIn },
    "@/lib/content": {}, "@/data/services": { services: [] },
    "@/lib/content/managed": { listEntries: async () => saved.map(payload => ({ payload })), saveEntry: async (_, value) => saved.push(value) },
    "@/lib/content/video-links": links,
  });
  const form = new FormData();
  form.set("url", "https://www.youtube.com/shorts/AbCdEF123_-?si=tracking");
  assert.equal((await actions.reelAction({}, form)).ok, true);
  assert.deepEqual(JSON.parse(JSON.stringify(saved[0])), { id: "reel-id", youtubeId: "AbCdEF123_-", url: "https://www.youtube.com/watch?v=AbCdEF123_-" });
  assert.match((await actions.reelAction({}, form)).message, /already/);
  form.set("url", "https://evil.example/reel/ABCdef123/");
  assert.match((await actions.reelAction({}, form)).message, /valid/);
  signedIn = false;
  assert.match((await actions.reelAction({}, form)).message, /sign in/);
  assert.equal(saved.length, 1);
});


test("YouTube parser accepts video URL formats and rejects unrelated or hostile URLs", () => {
  for (const url of [
    "https://www.youtube.com/watch?v=AbCdEF123_-&si=tracking",
    "https://youtu.be/AbCdEF123_-?si=tracking",
    "https://www.youtube.com/shorts/AbCdEF123_-",
    "https://m.youtube.com/watch?v=AbCdEF123_-",
    "https://www.youtube.com/embed/AbCdEF123_-",
    "https://www.youtube.com/live/AbCdEF123_-",
  ]) assert.equal(links.parseYouTubeId(url), "AbCdEF123_-");
  for (const url of ["http://youtu.be/AbCdEF123_-", "https://youtube.com.evil.example/watch?v=AbCdEF123_-", "https://www.youtube.com/playlist?list=AbCdEF123_-", "https://www.youtube.com/@fd_events", "https://youtu.be/short", "https://user:pass@youtube.com/watch?v=AbCdEF123_-", "<iframe src='https://youtu.be/AbCdEF123_-'></iframe>"]) assert.equal(links.parseYouTubeId(url), null);
});

test("showcase preserves old data but displays only valid YouTube videos", () => {
  const entries = [{id:"legacy",shortcode:"InstagramCode",url:"https://www.instagram.com/reel/InstagramCode/"}, {id:"new",youtubeId:"AbCdEF123_-"}, {id:"url-only",url:"https://youtu.be/AbCdEF123_-?si=tracking"}, {id:"bad",youtubeId:"<script>"}];
  const output = links.youtubeReelsForDisplay(entries);
  assert.equal(output.length, 2);
  assert.equal(output[0].url, "https://www.youtube.com/watch?v=AbCdEF123_-");
  assert.equal(entries.length, 4);
  assert.equal(output[1].youtubeId, "AbCdEF123_-");
});
