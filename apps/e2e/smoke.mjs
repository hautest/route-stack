// Baseline smoke test for the test apps (production servers must already be
// running).
// Usage: node smoke.mjs [app ...]   e.g. node smoke.mjs react-router-spa next
import { chromium } from "playwright";

const APPS = {
  next: { port: 3100, blocker: false },
  "react-router-spa": { port: 3101, blocker: true },
  "react-router-ssr": { port: 3102, blocker: true },
  "tanstack-router": { port: 3103, blocker: true },
  "tanstack-start": { port: 3104, blocker: true },
  plain: { port: 3105, plain: true },
};

const ROUTES = [
  "/",
  "/?category=dev",
  "/?rows=1000",
  "/about",
  "/search",
  "/search?q=React",
  "/search/results?q=React",
  "/items/1",
  "/items/1?tab=info",
  "/items/1/edit",
  "/products?id=1",
  "/login",
  "/lab",
  "/slow",
];
const PLAIN_ROUTES = [
  "/",
  "/?category=dev",
  "/?rows=1000",
  "/about",
  "/search",
  "/search/results?q=React",
  "/items/1",
  "/items/1?tab=info",
  "/products?id=1",
  "/lab",
];
const ERROR_ROUTES = [
  ["/error", "Render error in /error"],
  ["/crash", "App error"],
  ["/items/999", "not found"],
  ["/items/1?fail=1", "Couldn't load"],
  ["/no-such-page", "not found"],
];

const names = process.argv.slice(2).length
  ? process.argv.slice(2)
  : Object.keys(APPS);
let failed = 0;

const browser = await chromium.launch();
for (const name of names) {
  const app = APPS[name];
  const base = `http://localhost:${app.port}`;
  const results = [];
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
  });
  const errors = [];
  let page;

  // Kept screens of a route-stack stay in the DOM, hidden: page locators only
  // match visible elements.
  // Each check gets a fresh tab so history.length starts at 1 (Chromium caps it
  // at 50).
  const check = async (label, fn) => {
    page = await context.newPage();
    page.on(
      "console",
      (message) => message.type() === "error" && errors.push(message.text()),
    );
    page.on("pageerror", (error) => errors.push(error.message));
    try {
      const note = await fn();
      results.push(["ok", label, note]);
    } catch (error) {
      failed++;
      results.push(["FAIL", label, error.message.split("\n")[0]]);
    } finally {
      await page.close();
    }
  };

  const goto = async (path) => {
    await page.goto(base + path, { waitUntil: "load" });
    await page.waitForLoadState("networkidle");
  };
  const path = () =>
    decodeURIComponent(
      new URL(page.url()).pathname + new URL(page.url()).search,
    );
  const historyLength = () => page.evaluate(() => history.length);
  const expect = (cond, message) => {
    if (!cond) throw new Error(message);
  };

  // Then until the route-stack screens are quiet for 500ms (longer than the
  // apps' 300ms loaders): a slide may start after the URL changes, and while it
  // runs both screens are visible.
  const waitPath = async (pred) => {
    await page.waitForURL((url) =>
      pred(decodeURIComponent(url.pathname + url.search)),
    );
    await page.evaluate(() => (window.__quiet = null));
    await page.waitForFunction(
      () => {
        const hosts = [...document.querySelectorAll("[data-stack-screen]")];
        const lifted = hosts.some((host) => host.style.position === "fixed");
        const state = hosts
          .map((host) => host.dataset.stackScreen + host.style.display)
          .join();
        const quiet = window.__quiet;
        if (lifted || !quiet || quiet.state !== state)
          window.__quiet = { state, since: performance.now() };
        return (
          !lifted &&
          quiet?.state === state &&
          performance.now() - quiet.since > 500
        );
      },
      null,
      { polling: 50 },
    );
  };

  const back = async () => {
    await page.goBack({ waitUntil: "commit" });
  };

  for (const route of app.plain ? PLAIN_ROUTES : ROUTES) {
    await check(`load ${route}`, async () => {
      errors.length = 0;
      await goto(route);
      await page
        .locator(".header h1")
        .filter({ visible: true })
        .first()
        .waitFor();
      expect(errors.length === 0, `console errors: ${errors.join(" | ")}`);
    });
  }

  if (!app.plain) {
    for (const [route, text] of ERROR_ROUTES) {
      await check(`error ${route}`, async () => {
        await goto(route);
        await page
          .getByText(text)
          .filter({ visible: true })
          .first()
          .waitFor({ timeout: 5000 });
      });
    }
  }

  await check("feed push → back", async () => {
    await goto("/");
    const like = page.locator(".card .like").filter({ visible: true }).first();
    await like.click();
    expect(
      (await like.getAttribute("aria-pressed")) === "true",
      "like did not toggle",
    );

    await page
      .getByRole("button", { name: "Load more", exact: true })
      .filter({ visible: true })
      .click();
    await page.waitForFunction(
      () => document.querySelectorAll(".card").length > 300,
    );
    await page.evaluate(() => window.scrollTo(0, 3000));

    const before = await historyLength();
    await page.locator(".card h2 a").filter({ visible: true }).nth(4).click();
    await waitPath((current) => current === "/items/5");
    expect((await historyLength()) === before + 1, "item link did not push");
    await page.locator("#comments").filter({ visible: true }).waitFor();

    await back();
    await waitPath((current) => current === "/");
    await page.locator(".card").filter({ visible: true }).first().waitFor();

    const kept = await page.evaluate(() => ({
      liked:
        document.querySelector(".card .like")?.getAttribute("aria-pressed") ===
        "true",
      cards: document.querySelectorAll(".card").length,
      scrollY: Math.round(scrollY),
    }));
    return `back ok; liked=${kept.liked} cards=${kept.cards} scrollY=${kept.scrollY}`;
  });

  await check("category chip push → back", async () => {
    await goto("/");
    const before = await historyLength();
    await page
      .locator(".chips a", { hasText: "Dev" })
      .filter({ visible: true })
      .click();
    await waitPath((current) => current === "/?category=dev");
    expect((await historyLength()) === before + 1, "category did not push");
    await back();
    await waitPath((current) => current === "/");
  });

  await check("/search typing replaces ?q=", async () => {
    await goto("/search");
    const before = await historyLength();
    const input = page.locator('input[name="q"]').filter({ visible: true });
    expect(
      await input.evaluate((el) => el === document.activeElement),
      "search input not focused",
    );
    await input.pressSequentially("Stack", { delay: 50 });
    await waitPath((current) => current === "/search?q=Stack");
    expect((await historyLength()) === before, "typing pushed history entries");
    expect(
      await input.evaluate((el) => el === document.activeElement),
      "focus lost while typing",
    );
    await input.press("Enter");
    await waitPath((current) => current.startsWith("/search/results?q=Stack"));
    expect((await historyLength()) === before + 1, "submit did not push");
  });

  await check("/search/results sort normalize + push", async () => {
    await goto("/search/results?q=React");
    await waitPath((current) => current === "/search/results?q=React&sort=new");
    const before = await historyLength();
    expect(
      before === 2,
      `sort normalization pushed (history.length=${before})`,
    );
    await page
      .getByRole("button", { name: "Preview", exact: true })
      .filter({ visible: true })
      .first()
      .click();
    const input = page
      .locator('.content input[name="q"]')
      .filter({ visible: true });
    await input.fill("Router");
    await input.press("Enter");
    await waitPath(
      (current) => current === "/search/results?q=Router&sort=new",
    );
    expect((await historyLength()) === before + 1, "new query did not push");
    await back();
    await waitPath((current) => current === "/search/results?q=React&sort=new");
    await page
      .locator(".header h1", { hasText: "React" })
      .filter({ visible: true })
      .waitFor();
  });

  await check("/products?id= push → back", async () => {
    await goto("/products?id=1");
    await page
      .getByRole("button", { name: "+" })
      .filter({ visible: true })
      .click();
    const before = await historyLength();
    await page
      .getByRole("link", { name: "Product 2", exact: true })
      .filter({ visible: true })
      .click();
    await waitPath((current) => current === "/products?id=2");
    expect((await historyLength()) === before + 1, "product link did not push");
    await page
      .locator(".header h1", { hasText: "Product 2" })
      .filter({ visible: true })
      .waitFor();
    await back();
    await waitPath((current) => current === "/products?id=1");
    await page
      .getByText("Product 1")
      .filter({ visible: true })
      .first()
      .waitFor();
  });

  await check("/items comments scroll + tab push", async () => {
    await goto("/items/1");
    const before = await historyLength();
    await page
      .getByRole("button", { name: "Go to comments ↓" })
      .filter({ visible: true })
      .click();
    expect((await historyLength()) === before, "scroll added an entry");
    expect(
      (await page.evaluate(() => scrollY)) > 0,
      "did not scroll to comments",
    );
    await page
      .getByRole("link", { name: "Info", exact: true })
      .filter({ visible: true })
      .click();
    await waitPath((current) => current === "/items/1?tab=info");
    expect((await historyLength()) === before + 1, "tab did not push");
  });

  if (!app.plain) {
    await check("logged out: /me redirects before render", async () => {
      await context.clearCookies();
      await goto("/");
      await page.evaluate(() =>
        document.querySelector('.tabbar a[href="/me"]').click(),
      );
      await waitPath((current) => current === "/login?next=/me");
    });

    await check("logged out: /orders redirects after loading", async () => {
      await goto("/orders");
      await waitPath((current) => current.startsWith("/login?next=/orders"));
    });

    await check("logged out: /settings client guard", async () => {
      await goto("/settings");
      await waitPath((current) => current === "/login?next=/settings");
    });

    await check("login → next (replace)", async () => {
      await goto("/");
      await goto("/login?next=/settings");
      const before = await historyLength();
      await page
        .getByRole("button", { name: "Log in", exact: true })
        .filter({ visible: true })
        .click();
      await waitPath((current) => current === "/settings");
      await page
        .getByText("Push notifications")
        .filter({ visible: true })
        .waitFor();
      expect((await historyLength()) === before, "login did not replace");
    });

    await check("logged in: /me /orders /settings", async () => {
      await goto("/me");
      await page
        .getByRole("button", { name: "Log out", exact: true })
        .filter({ visible: true })
        .waitFor();
      await goto("/orders");
      await page
        .getByText("A-1000")
        .filter({ visible: true })
        .waitFor({ timeout: 5000 });
      await goto("/settings");
      await page
        .getByText("Push notifications")
        .filter({ visible: true })
        .waitFor();
      await goto("/login?next=/orders");
      await waitPath((current) => current === "/orders");
    });

    await check("edit save replaces to detail", async () => {
      await goto("/items/2");
      await page
        .getByRole("link", { name: "Edit", exact: true })
        .filter({ visible: true })
        .click();
      await waitPath((current) => current === "/items/2/edit");
      const before = await historyLength();
      await page
        .locator('input[name="title"]')
        .filter({ visible: true })
        .fill("Updated title 2");
      await page
        .getByRole("button", { name: "Save", exact: true })
        .filter({ visible: true })
        .click();
      await waitPath((current) => current === "/items/2");
      await page
        .locator(".header h1", { hasText: "Updated title 2" })
        .filter({ visible: true })
        .waitFor();
      expect((await historyLength()) === before, "save did not replace");
    });

    if (app.blocker) {
      await check("edit blocker modal", async () => {
        await goto("/items/3");
        await page
          .getByRole("link", { name: "Edit", exact: true })
          .filter({ visible: true })
          .click();
        await waitPath((current) => current === "/items/3/edit");
        await page
          .locator('input[name="title"]')
          .filter({ visible: true })
          .fill("Unsaved title");
        await page
          .getByRole("button", { name: "Go back", exact: true })
          .filter({ visible: true })
          .click();
        const dialog = page.getByRole("alertdialog").filter({ visible: true });
        await dialog.waitFor();
        await dialog
          .getByRole("button", { name: "Cancel", exact: true })
          .click();
        await dialog.waitFor({ state: "hidden" });
        await page.waitForTimeout(300);
        expect(path() === "/items/3/edit", `cancel left the page: ${path()}`);
        expect(
          (await page
            .locator('input[name="title"]')
            .filter({ visible: true })
            .inputValue()) === "Unsaved title",
          "input lost after cancel",
        );
        await page
          .getByRole("button", { name: "Go back", exact: true })
          .filter({ visible: true })
          .click();
        await dialog.waitFor();
        await dialog
          .getByRole("button", { name: "Leave", exact: true })
          .click();
        await waitPath((current) => current === "/items/3");
      });
    }

    await check("logout", async () => {
      await goto("/me");
      await page
        .getByRole("button", { name: "Log out", exact: true })
        .filter({ visible: true })
        .click();
      await waitPath((current) => current === "/");
      await goto("/me");
      await waitPath((current) => current === "/login?next=/me");
    });
  }

  await context.close();
  console.log(`\n== ${name} (${base})`);
  for (const [status, label, note] of results) {
    console.log(`${status.padEnd(4)} ${label}${note ? `  — ${note}` : ""}`);
  }
}
await browser.close();
process.exitCode = failed ? 1 : 0;
