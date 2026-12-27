import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";
import test from "node:test";

const require = createRequire(import.meta.url);
async function loadStore() {
  const dir = await mkdtemp(path.join(tmpdir(), "fd-content-test-"));
  const source = await readFile(
    new URL("../src/lib/content/managed.ts", import.meta.url),
    "utf8",
  );
  const output = ts.transpileModule(source, {
    compilerOptions: {
      esModuleInterop: true,
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const exports = {};
  vm.runInNewContext(output, {
    exports,
    process: { cwd: () => dir, env: {} },
    console,
    require: (id) => {
      if (id === "server-only") return {};
      if (id === "next/cache") return { cacheLife() {}, cacheTag() {} };
      if (id === "@/data/services") return { services: [] };
      if (id === "./index") return { usingSupabase: false };
      if (id === "@supabase/supabase-js")
        return {
          createClient() {
            throw Error("Unexpected external connection");
          },
        };
      return require(id);
    },
  });
  return {
    store: exports,
    dir,
    clean: () => rm(dir, { recursive: true, force: true }),
  };
}

test("invitations use hashed codes, fix the name and event, and can only be redeemed once", async () => {
  const { store, dir, clean } = await loadStore();
  try {
    const code = await store.createInvitation(
      "Customer One",
      "Wedding · Kalpetta",
    );
    assert.match(code, /^[A-F0-9]{4}(?:-[A-F0-9]{4}){5}$/);
    assert.ok(
      !(
        await readFile(path.join(dir, "content/managed.json"), "utf8")
      ).includes(code),
    );
    const results = await Promise.allSettled([
      store.submitInvitedReview(
        code,
        5,
        "Wonderful celebration and thoughtful care.",
      ),
      store.submitInvitedReview(
        code,
        2,
        "A second submission must not be accepted.",
      ),
    ]);
    assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
    const pending = await store.listEntries("guest-review");
    assert.equal(pending.length, 1);
    assert.equal(pending[0].payload.name, "Customer One");
    assert.equal(pending[0].payload.event, "Wedding · Kalpetta");
    assert.equal(pending[0].payload.status, "pending");
    assert.equal((await store.getManagedContent()).reviews.length, 0);
    await store.saveEntry("guest-review", {
      ...pending[0].payload,
      status: "approved",
    });
    assert.equal((await store.getManagedContent()).reviews.length, 1);
  } finally {
    await clean();
  }
});

test("revoked, expired and invalid codes cannot submit reviews", async () => {
  const { store, dir, clean } = await loadStore();
  try {
    const code = await store.createInvitation("Customer Two", "Onam");
    const [invite] = await store.getInvitations();
    await store.revokeInvitation(invite.id);
    await assert.rejects(
      store.submitInvitedReview(code, 5, "A review for a revoked invitation."),
    );
    const second = await store.createInvitation("Customer Three", "Reception");
    const file = path.join(dir, "content/managed.json"),
      data = JSON.parse(await readFile(file, "utf8"));
    data.invitations[0].expiresAt = "2000-01-01T00:00:00.000Z";
    await writeFile(file, JSON.stringify(data));
    await assert.rejects(
      store.submitInvitedReview(
        second,
        5,
        "A review for an expired invitation.",
      ),
    );
    await assert.rejects(
      store.submitInvitedReview(
        "0000-0000-0000-0000-0000-0000",
        5,
        "A review for an invalid invitation.",
      ),
    );
    assert.equal((await store.listEntries("guest-review")).length, 0);
  } finally {
    await clean();
  }
});

test("a private link edits one review and each change needs fresh approval", async () => {
  const { store, dir, clean } = await loadStore();
  try {
    const link = await store.createInvitation("Guest", "Reception", true);
    const other = await store.createInvitation("Second guest", "", true);
    const code = await store.createInvitation("Legacy guest", "");
    assert.equal(await store.getReviewEditor(code), null);
    assert.equal((await store.getReviewEditor(link)).name, "Guest");
    assert.equal((await store.getReviewEditor(link)).review, null);
    const first = "Everything ran on time.";
    const edit = "We loved the music and the food.";
    await Promise.all([1, 2].map(() => store.submitInvitedReview(link, 4, first)));
    const [entry] = await store.listEntries("guest-review");
    await store.approveGuestReview(entry.payload);
    await store.submitInvitedReview(link, 4, first);
    assert.equal((await store.getReviewEditor(link)).review.status, "approved");
    await store.submitInvitedReview(link, 5, edit);
    const { review } = await store.getReviewEditor(link);
    assert.equal(review.rating, 5);
    assert.equal(review.quote, edit);
    assert.equal(review.status, "pending");
    assert.equal((await store.listEntries("guest-review")).length, 1);
    assert.equal((await store.getManagedContent()).reviews.length, 0);
    await assert.rejects(store.approveGuestReview(entry.payload), /changed/);
    assert.equal((await store.getReviewEditor(other)).review, null);
    await store.revokeInvitation(entry.id);
    assert.equal(await store.getReviewEditor(link), null);
    await assert.rejects(store.submitInvitedReview(link, 2, first));
    const file = path.join(dir, "content/managed.json");
    const data = JSON.parse(await readFile(file, "utf8"));
    data.invitations.find(i => i.name === "Second guest").expiresAt = "2000-01-01";
    await writeFile(file, JSON.stringify(data));
    assert.equal(await store.getReviewEditor(other), null);
    await assert.rejects(store.submitInvitedReview(other, 4, first));
  } finally {
    await clean();
  }
});

test("seasonal spotlight respects date boundaries and enable state", async () => {
  const { store, clean } = await loadStore();
  try {
    const p = { enabled: true, startsOn: "2027-01-01", endsOn: "2027-01-31" };
    assert.equal(store.promotionIsActive(p, "2026-12-31"), false);
    assert.equal(store.promotionIsActive(p, "2027-01-01"), true);
    assert.equal(store.promotionIsActive(p, "2027-01-31"), true);
    assert.equal(store.promotionIsActive(p, "2027-02-01"), false);
    assert.equal(
      store.promotionIsActive({ ...p, enabled: false }, "2027-01-15"),
      false,
    );
  } finally {
    await clean();
  }
});

test("concurrent content saves preserve every entry and deletion removes only its target", async () => {
  const { store, clean } = await loadStore();
  try {
    await Promise.all(
      [1, 2, 3, 4].map((i) =>
        store.saveEntry("reel", {
          id: String(i),
          title: `Film ${i}`,
          shortcode: "AbCdEF123",
        }),
      ),
    );
    assert.equal((await store.listEntries("reel")).length, 4);
    await store.deleteEntry("2");
    assert.equal((await store.listEntries("reel")).length, 3);
  } finally {
    await clean();
  }
});

test("Instagram links cannot inject arbitrary iframes or external hosts", async () => {
  const source = await readFile(
    new URL("../src/lib/content/video-links.ts", import.meta.url),
    "utf8",
  );
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.CommonJS },
    }).outputText,
    { exports, URL },
  );
  assert.equal(
    exports.parseInstagramShortcode(
      "https://www.instagram.com/reel/AbCdEF123/?igsh=123",
    ),
    "AbCdEF123",
  );
  for (const url of [
    "https://instagram.com.evil.example/reel/AbCdEF123/",
    "javascript:alert(1)",
    "<iframe src='https://example.com'></iframe>",
    "https://www.instagram.com/accounts/login/",
    "http://www.instagram.com/reel/AbCdEF123/",
  ])
    assert.equal(exports.parseInstagramShortcode(url), null);
});
