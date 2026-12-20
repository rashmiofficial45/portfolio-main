const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { chromium, firefox, webkit } = require("playwright");

const engine = { chromium, firefox, webkit }[process.env.PLAYWRIGHT_BROWSER || "chromium"];
// Default macOS WebKit settings use Option+Tab to include links.
const tabKey = engine === webkit && process.platform === "darwin" ? "Alt+Tab" : "Tab";
const baseURL = `http://127.0.0.1:${process.env.PORT || 3000}`;
const widths = [320, 375, 390, 430, 768, 1024, 1440];
let browser;

before(async () => {
  browser = await engine.launch({ channel: engine === chromium ? process.env.PLAYWRIGHT_CHANNEL : undefined });
});
after(() => browser?.close());

async function open(t, path = "/", width = 390, beforeNavigate) {
  const page = await browser.newPage({ baseURL, viewport: { width, height: 844 }, reducedMotion: "reduce" });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  // Browser checks must never add visits to the portfolio counter.
  await page.route("**/api/views", route => route.fulfill({ json: { views: 1 } }));
  await beforeNavigate?.(page);
  const response = await page.goto(path);
  assert.equal(response.status(), 200);
  await page.evaluate(() => document.fonts.ready);
  return page;
}

for (const path of ["/", "/resources", "/case-studies/lighthouse", "/case-studies/inframind", "/case-studies/raynote"]) {
  test(`${path} fits mobile through desktop and has accessible labels`, async t => {
    const page = await open(t, path);
    assert.equal(await page.locator("h1").count(), 1);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    assert.equal(new URL(canonical).pathname, path);
    for (const summary of await page.locator(".project > summary").all()) await summary.click();
    await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
    for (const width of widths) {
      await page.setViewportSize({ width, height: 844 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      const clipped = await page.locator("main a:visible, header a:visible, table").evaluateAll(nodes =>
        nodes.filter(node => {
          const rect = node.getBoundingClientRect();
          return rect.left < -1 || rect.right > innerWidth + 1;
        }).map(node => node.textContent));
      assert.deepEqual(clipped, [], `Content outside the viewport at ${width}px`);
      if (width === 320 || width === 1440) {
        const violations = await page.evaluate(async () => {
          const results = await axe.run({ runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } });
          return results.violations.map(rule => [rule.id, rule.nodes[0].target]);
        });
        assert.deepEqual(violations, []);
      }
    }
  });
}

test("keyboard focus marks the label or icon without boxing the control", async t => {
  const page = await open(t);
  const project = page.locator(".project-entry").first();
  await project.locator("summary").press("Enter");
  for (const link of await project.locator(".project-links a").all()) {
    await page.keyboard.press(tabKey);
    assert.ok(await link.evaluate(node => node.matches(":focus-visible")));
    assert.deepEqual(await link.evaluate(node => {
      const style = getComputedStyle(node);
      return [style.outlineStyle, style.textDecorationLine];
    }), ["none", "underline"]);
  }
  const icon = page.locator(".contact-copy").first();
  await icon.focus();
  assert.equal(await icon.evaluate(node => getComputedStyle(node).outlineStyle), "none");
  assert.equal(await icon.evaluate(node => getComputedStyle(node, "::after").borderBottomStyle), "solid");
});

test("reverse tab keeps the focused link below the sticky header", async t => {
  const page = await open(t);
  const links = page.locator(".certification-link");
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await links.nth(1).focus();
    // Start with the preceding row just behind the sticky header.
    await links.first().evaluate(link => window.scrollBy(0, link.getBoundingClientRect().top - 4));
    await page.keyboard.press(`Shift+${tabKey}`);
    await page.waitForFunction(() => {
      const link = document.querySelector(".certification-link");
      const header = document.querySelector(".portfolio-header");
      const rect = link.getBoundingClientRect();
      return document.activeElement === link && rect.top >= header.getBoundingClientRect().bottom && rect.bottom <= innerHeight;
    });
  }
});

test("search takes over from the activity calendar and navigates without a scroll lock", async t => {
  const page = await open(t);
  for (const shortcut of ["Meta+k", "Control+k"]) {
    await page.locator(".activity-date-trigger").click();
    await page.locator(".activity-calendar-dialog[open]").waitFor();
    await page.keyboard.press(shortcut);
    const input = page.getByRole("searchbox");
    await input.waitFor();
    assert.equal(await page.locator("dialog[open]").count(), 1);
    assert.equal(await page.locator("html[data-activity-calendar-open]").count(), 0);
    assert.ok(await input.evaluate(node => node === document.activeElement));
    await input.fill("Projects");
    await input.press("Enter");
    await page.waitForURL("**/#projects");
    await page.waitForFunction(() => {
      const top = document.querySelector("#projects").getBoundingClientRect().top;
      return top >= document.querySelector(".portfolio-header").getBoundingClientRect().bottom && top < innerHeight;
    });
    assert.equal(await page.locator("dialog[open]").count(), 0);
  }
});

test("search, navigation, theme and keyboard shortcuts", async t => {
  const page = await open(t);
  await page.keyboard.press(tabKey);
  assert.equal(await page.locator(":focus").innerText(), "Skip to content");
  await page.keyboard.press("Enter");
  await page.waitForURL("**/#main-content");
  await page.keyboard.press("Meta+k");
  const input = page.getByRole("searchbox");
  await input.fill("TE");
  assert.equal(await page.locator(".search-result").first().innerText(), "Tech stack");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await page.waitForURL("**/#skills");
  await page.keyboard.press("Control+k");
  for (const query of ["InfraMind", "RAG case study"]) {
    await input.fill(query);
    assert.equal(await page.locator(".search-result").first().innerText(), "Projects");
  }
  await page.keyboard.press("Control+k");
  await input.waitFor({ state: "hidden" });
  assert.equal(await page.locator(".search-dialog :focus").count(), 0);
  await page.keyboard.press("d");
  await page.locator("html.dark").waitFor();
  const fade = page.locator(".theme-fade");
  assert.equal(await fade.evaluate(node => getComputedStyle(node).opacity), "0");
  assert.equal(await fade.evaluate(node => node.getAnimations().length), 0);
  await page.keyboard.press("d");
  await page.locator("html.light").waitFor();
  await page.getByRole("navigation", { name: "Main navigation" }).getByText("Projects").click();
  await page.waitForURL("**/#projects");
  const entries = page.locator(".project-entry");
  for (const entry of await entries.all()) {
    const summary = entry.locator("summary");
    const details = entry.locator("details");
    const wasOpen = await details.evaluate(node => node.open);
    await summary.press("Enter");
    assert.equal(await details.evaluate(node => node.open), !wasOpen);
    assert.ok(await entry.locator(".project-links a:visible").count() >= 1);
  }
  assert.equal(await page.getByRole("link", { name: "Live demo for InfraMind" }).getAttribute("href"),
    "https://inframind.rashmiranjanparija.in/#explore");
});

test("projects reset on reload and only show the web demo when collapsed", async t => {
  const page = await open(t, "/", 320);
  const entries = page.locator(".project-entry");
  assert.ok(await entries.count() > 0);
  for (const entry of await entries.all()) {
    assert.equal(await entry.locator("details[open]").count(), 0);
    assert.equal(await entry.locator("a:visible").count(), 1);
    const demo = entry.locator(".project-demo");
    assert.ok(await demo.isVisible());
    assert.equal((await demo.innerText()).trim(), "Live");
    await entry.locator(".project-chevron").click();
    assert.equal(await entry.locator(".project-links a:visible").count(), 2);
    const links = entry.locator("a:visible");
    assert.ok(await links.count() >= 3, await entry.locator(".project-title").innerText());
    for (const link of await links.all()) {
      const url = new URL(await link.getAttribute("href"), baseURL);
      assert.ok(url.origin === baseURL || url.protocol === "https:");
      if (await link.evaluate(a => a.matches(".project-case-study a, .project-links a:not(:first-child)"))) {
        assert.equal(await link.getAttribute("target"), null);
      } else {
        assert.equal(await link.getAttribute("target"), "_blank");
        assert.match(await link.getAttribute("rel"), /\bnoopener\b/);
      }
    }
  }
  await page.reload();
  assert.equal(await page.locator(".project[open]").count(), 0);
});

test("case studies open in the current tab at the correct project", async t => {
  const page = await open(t);
  for (const [title, path] of [
    ["WeHub", "/case-studies/lighthouse#wehub"],
    ["FileStore", "/case-studies/lighthouse#filestore"],
    ["InfraMind", "/case-studies/inframind"],
    ["RayNote", "/case-studies/raynote"],
  ]) {
    const project = page.locator(".project-entry").filter({ has: page.getByText(title, { exact: true }) });
    await project.locator("summary").click();
    await project.locator('.project-links a[href^="/case-studies/"]').click();
    await page.waitForURL(baseURL + path);
    await page.locator("main h1").waitFor();
    assert.equal(await page.locator('main section a[target="_blank"]:not(.section-heading a)').count(), 0);
    assert.equal(page.context().pages().length, 1);
    await page.goBack();
    await page.waitForURL(baseURL + "/");
  }
});

test("InfraMind separates staging results from the local typing benchmark and links the evidence", async t => {
  const page = await open(t, "/case-studies/inframind");
  const scores = await page.locator("#results tbody tr").evaluateAll(rows =>
    rows.map(row => [...row.cells].slice(1).map(cell => cell.textContent)));
  assert.deepEqual(scores, [
    ["23/50", "37/50"], ["1/11", "9/11"], ["1/4", "4/4"],
    ["14.54 s", "8.95 s"], ["39.54 s", "23.18 s"],
  ]);
  assert.match(await page.locator("#calculations").innerText(), /25% increase/);
  assert.match(await page.locator("#chat").innerText(), /69 ms to 12.5 ms/);
  await page.locator("#results summary").click();
  assert.match(await page.locator("#results details").innerText(), /91 to 108 out of 150/);
  const href = await page.locator("#results a[download]").getAttribute("href");
  const data = await (await page.request.get(href)).json();
  assert.equal(data.newQuestions.length, 50);
  assert.equal(data.regression.length, 150);
  assert.equal(data.typing.before.length, 6);
  assert.equal(data.typing.after.length, 6);
  await page.locator('main a[href="/#projects"]').click();
  await page.waitForURL(baseURL + "/#projects");
  assert.equal(page.context().pages().length, 1);
});

test("Browse resources and reading links stay in the current tab", async t => {
  const page = await open(t);
  const cards = page.locator(".resource-link");
  assert.ok(await cards.count() > 0);
  assert.equal(await page.locator(".resource-link[target]").count(), 0);
  await page.locator(".resources-browse").click();
  await page.waitForURL(baseURL + "/resources");
  assert.equal(await page.locator(".resource-link[target]").count(), 0);
  const article = await cards.first().getAttribute("href");
  // Exercise real browser navigation without relying on a third-party site.
  await page.route(article, route => route.fulfill({ contentType: "text/plain", body: "Test article" }));
  await cards.first().click();
  await page.waitForURL(article);
  assert.equal(page.context().pages().length, 1);
  await page.goBack();
  await page.waitForURL(baseURL + "/resources");
  await page.goBack();
  await page.waitForURL(baseURL + "/");
  assert.equal(page.context().pages().length, 1);
});

test("sitemap entries have matching canonical URLs and a usable social preview", async t => {
  const page = await open(t);
  const origin = new URL(await page.locator('link[rel="canonical"]').getAttribute("href")).origin;
  const sitemap = await page.request.get("/sitemap.xml");
  assert.ok(sitemap.ok());
  const urls = [...(await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
  assert.ok(urls.includes(origin + "/"));
  assert.ok(urls.includes(origin + "/case-studies/inframind"));
  assert.equal(new Set(urls).size, urls.length);
  for (const url of urls) {
    assert.equal(new URL(url).origin, origin);
    assert.equal((await page.goto(new URL(url).pathname)).status(), 200);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    const shared = await page.locator('meta[property="og:url"]').getAttribute("content");
    assert.equal(new URL(canonical).href, url);
    assert.equal(new URL(shared).href, url);
    const image = await page.locator('meta[property="og:image"]').getAttribute("content");
    assert.equal(await page.locator('meta[name="twitter:image"]').getAttribute("content"), image);
    assert.equal(new URL(image).origin, origin);
    const size = await page.evaluate(async path => {
      const img = new Image();
      img.src = path;
      await img.decode();
      return [img.naturalWidth, img.naturalHeight];
    }, new URL(image).pathname);
    assert.deepEqual(size, [1200, 630]);
  }
});

test("calendar dates, keyboard navigation and mobile month picker", async t => {
  const page = await open(t);
  await page.waitForLoadState("networkidle");
  const selected = page.locator(".calendar-day[data-selected]");
  const last = Number(await selected.getAttribute("data-day"));
  assert.ok(last >= 364);
  await selected.press("ArrowLeft");
  assert.equal(Number(await selected.getAttribute("data-day")), last - 7);
  await page.keyboard.press("End");
  assert.equal(Number(await selected.getAttribute("data-day")), last);
  await page.locator(".activity-date-trigger").click();
  const month = page.locator(".activity-calendar-header span");
  const current = await month.innerText();
  await page.getByRole("button", { name: "Previous month" }).click();
  assert.notEqual(await month.innerText(), current);
  await page.getByRole("button", { name: "Next month" }).click();
  assert.equal(await month.innerText(), current);
  await page.getByRole("button", { name: "Latest date" }).click();
  await page.locator(".activity-calendar-dialog").waitFor({ state: "hidden" });
});

test("a delayed activity refresh preserves the selected date and open month", { timeout: 30000 }, async t => {
  const snapshot = require("../src/data/github-contributions.json");
  const days = snapshot.weeks.flat().map(([contributions, level], i) => ({
    date: new Date(Date.parse(snapshot.start) + (i + 7) * 86400000).toISOString().slice(0, 10),
    contributions, level, commits: null,
  }));
  const pending = Promise.withResolvers();
  const page = await open(t, "/", 390, p =>
    p.route("**/api/github-activity", route => pending.resolve(route)));
  const request = await pending.promise;
  await page.getByRole("button", { name: "Previous day" }).click();
  const selected = page.locator(".activity-date-result time");
  const original = await selected.getAttribute("datetime");
  await page.locator(".activity-date-trigger").click();
  await page.keyboard.press("PageUp");
  const focused = page.locator(".activity-calendar-date:focus");
  const focusedDate = async () => (await focused.getAttribute("aria-label")).split(", ").slice(0, -1).join(", ");
  const day = await focusedDate();
  await request.fulfill({ json: days });
  await page.locator(".activity-summary").filter({ hasText: "Saved snapshot" }).waitFor({ state: "hidden" });
  assert.ok(await page.locator(".activity-calendar-dialog").isVisible());
  assert.equal(await selected.getAttribute("datetime"), original);
  assert.equal(await focusedDate(), day);
  await page.getByRole("button", { name: "Latest date" }).click();
  assert.equal(await selected.getAttribute("datetime"), days.at(-1).date);
});
