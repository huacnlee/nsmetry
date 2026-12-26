/**
 * Where a user finds app updates, headless: the quiet check at start, "Check for Updates…" in the account menu, and
 * neither in a run that does not update itself (the web, `nsh run`). NSH's updater is a stand-in that records what
 * the app asks of it. macOS's app menu is the system's: no headless test reaches it.
 */
import { expect, open, test } from "nsh/test";

const S = "https://stats.test";
const owner = { id: 1, email: "owner@example.com", role: "owner", created_at: 0, siteIds: [] };
const network = {
  [`GET ${S}/api/me`]: { body: { user: owner, trackerUrl: `${S}/t.js`, version: "0.3.0", update: null } },
  [`GET ${S}/api/sites`]: { body: { sites: [{ id: 7, domain: "example.com", created_at: 0 }] } },
};
const signedIn = { server: S, [`session:${S}`]: JSON.stringify({ token: "tok-1", user: owner }) };

type Prompt = { quiet?: boolean } | undefined;

/** `nsh/updater` as in an installed app of `version` (null: a run that does not update itself). */
function updater(version: string | null) {
  const prompts: Prompt[] = [];
  const modules = {
    "nsh/updater": {
      shellInfo: { version, build: null }, // a value: the app calls it synchronously
      promptForUpdate: (options: Prompt) => void prompts.push(options),
    },
  };
  return { prompts, modules };
}

test("an installed app checks once at start, quietly", async () => {
  const { prompts, modules } = updater("0.1.5");
  const app = await open("./App.tsx", { width: 1280, height: 800, platform: "macos", network, storage: signedIn, modules });
  await app.waitFor("id:account");
  expect(prompts.length).toBe(1);
  expect(prompts[0]?.quiet).toBe(true);
  app.dispose();
});

test("Check for Updates… in the account menu asks with every outcome shown", async () => {
  const { prompts, modules } = updater("0.1.5");
  const app = await open("./App.tsx", { width: 1280, height: 800, platform: "linux", network, storage: signedIn, modules });
  await app.waitFor("id:account");
  await app.press("id:account");
  await app.press("id:check-updates");
  await app.waitUntil(() => prompts.length === 2);
  expect(prompts[1]?.quiet ?? false).toBe(false);
  app.dispose();
});

test("a run that does not update itself neither checks nor offers to", async () => {
  const { prompts, modules } = updater(null);
  const app = await open("./App.tsx", { width: 1280, height: 800, platform: "web", network, storage: signedIn, modules });
  await app.waitFor("id:account");
  await app.press("id:account");
  await app.waitFor("id:sign-out");
  expect(app.shows("id:check-updates")).toBe(false);
  expect(prompts.length).toBe(0);
  app.dispose();
});
