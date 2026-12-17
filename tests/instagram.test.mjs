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
  form.set("url", "https://www.instagram.com/reel/ABCdef123/?igsh=tracking");
  assert.equal((await actions.reelAction({}, form)).ok, true);
  assert.deepEqual(JSON.parse(JSON.stringify(saved[0])), { id: "reel-id", shortcode: "ABCdef123", url: "https://www.instagram.com/reel/ABCdef123/" });
  assert.match((await actions.reelAction({}, form)).message, /already/);
  form.set("url", "https://evil.example/reel/ABCdef123/");
  assert.match((await actions.reelAction({}, form)).message, /valid/);
  signedIn = false;
  assert.match((await actions.reelAction({}, form)).message, /sign in/);
  assert.equal(saved.length, 1);
});

test("preview resolution preserves covers without credentials and accepts only Meta CDN media", async () => {
  let requests = 0;
  const env = {};
  const preview = await load("src/lib/content/instagram.ts", {
    "server-only": {}, "next/cache": { cacheLife() {}, cacheTag() {} }, "./video-links": links,
  }, { process: { env }, fetch: async () => { requests++; return { ok: true, json: async () => ({ data: [
    { permalink: "https://www.instagram.com/reel/ABCdef123/", media_type: "VIDEO", thumbnail_url: "https://scontent.cdninstagram.com/cover.jpg", media_url: "https://video.cdninstagram.com/reel.mp4" },
  ] }) }; } });
  const reels = [{ id: "one", shortcode: "ABCdef123", poster: "/old-cover.webp" }];
  assert.equal((await preview.reelsForDisplay(reels))[0].poster, "/old-cover.webp");
  assert.equal(requests, 0);
  env.INSTAGRAM_USER_ID = "123456"; env.INSTAGRAM_ACCESS_TOKEN = "test-server-secret";
  const [result] = await preview.reelsForDisplay(reels);
  assert.equal(requests, 1);
  assert.equal(result.videoUrl, "https://video.cdninstagram.com/reel.mp4");
  assert.equal(result.poster, "https://scontent.cdninstagram.com/cover.jpg");
  assert.equal(JSON.stringify(result).includes(env.INSTAGRAM_ACCESS_TOKEN), false);
  for (const bad of ["http://video.cdninstagram.com/a", "https://cdninstagram.com.evil.example/a", "https://user:pass@video.cdninstagram.com/a", "javascript:alert(1)"]) assert.equal(preview.instagramCdnUrl(bad), undefined);
});

test("failed Instagram API leaves a usable canonical reel link", async () => {
  const preview = await load("src/lib/content/instagram.ts", {
    "server-only": {}, "next/cache": { cacheLife() {}, cacheTag() {} }, "./video-links": links,
  }, { process: { env: { INSTAGRAM_USER_ID: "123", INSTAGRAM_ACCESS_TOKEN: "expired" } }, fetch: async () => ({ ok: false }) });
  const [result] = await preview.reelsForDisplay([{ id: "one", shortcode: "ABCdef123" }]);
  assert.equal(result.url, "https://www.instagram.com/reel/ABCdef123/");
  assert.equal(result.videoUrl, undefined);
});
