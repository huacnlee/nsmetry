/**
 * The web build takes its server from the page's address: `?demo` opens the demo, any other address
 * is the server to sign in to, with no server field. Native apps have no page and ask for the server.
 */
import { describe, expect, open, test } from "nsh/test";

const S = "https://stats.test";
const owner = { id: 1, email: "owner@example.com", role: "owner", created_at: 0, siteIds: [] };

/** The app as a page at `page`, in a browser that has used another server before. */
const openPage = (page: string) =>
  open("./fixtures/web-page.fixture.tsx", {
    width: 1280,
    height: 900,
    platform: "web",
    host: { params: { page } },
    storage: { server: "https://other.test" },
    network: {
      [`POST ${S}/api/auth/start`]: { body: { ok: true, delivery: "email" } },
      [`POST ${S}/api/auth/verify`]: { body: { token: "tok-1", user: owner } },
      [`GET ${S}/api/me`]: { body: { user: owner, trackerUrl: `${S}/t.js`, version: "0.3.0", update: null } },
      [`GET ${S}/api/sites`]: { body: { sites: [] } },
    },
  });

describe("the web build's page", () => {
  for (const query of ["?demo", "?ref=readme&demo=1"]) {
    test(`${query} opens straight into the demo, without the network`, async () => {
      const app = await openPage(`${S}/nsmetry/${query}`);
      await app.waitFor("id:screen-overview");
      expect(app.requests().length).toBe(0);
      app.dispose();
    });
  }

  test("the page's origin is the server: no server field, and requests go there", async () => {
    const app = await openPage(`${S}/?democracy`);
    await app.waitFor("id:send-code");
    expect(app.shows("id:server")).toBe(false);
    await app.type("id:email", "owner@example.com");
    await app.press("id:send-code");
    await app.waitFor("id:code");
    await app.type("id:code", "ABCD2345");
    await app.waitUntil(() => app.requests().some((r) => r.url === `${S}/api/me`));
    expect(app.requests().every((r) => r.url.startsWith(`${S}/`))).toBe(true);
    expect(app.storage()[`session:${S}`]).toContain("tok-1");
    app.dispose();
  });

  test("leaving the demo signs in to the page's origin", async () => {
    const app = await openPage(`${S}/?demo`);
    await app.waitFor("id:screen-overview");
    await app.press("id:account");
    await app.press("id:sign-out");
    await app.waitFor("id:send-code");
    expect(app.shows("id:server")).toBe(false);
    await app.type("id:email", "owner@example.com");
    await app.press("id:send-code");
    await app.waitFor("id:code");
    expect(app.requests().map((r) => r.url)).toEqual([`${S}/api/auth/start`]);
    app.dispose();
  });
});

describe("the native apps", () => {
  for (const platform of ["macos", "windows", "linux", "ios", "android"] as const) {
    test(`${platform} asks for the server`, async () => {
      const app = await open("./App.tsx", { platform });
      await app.waitFor("id:send-code");
      expect(app.shows("id:server")).toBe(true);
      app.dispose();
    });
  }
});
