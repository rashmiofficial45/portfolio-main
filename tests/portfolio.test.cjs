const assert = require("node:assert/strict");
const { readFile } = require("node:fs/promises");
const { after, before, test } = require("node:test");
const { chromium, firefox, webkit } = require("playwright");

const engine = { chromium, firefox, webkit }[process.env.PLAYWRIGHT_BROWSER || "chromium"];
// Default macOS WebKit settings use Option+Tab to include links.
const tabKey = engine === webkit && process.platform === "darwin" ? "Alt+Tab" : "Tab";
const baseURL = `http://127.0.0.1:${process.env.PORT || 3000}`;
const widths = [280, 320, 375, 390, 430, 621, 768, 1024, 1440];
let browser;

before(async () => {
  browser = await engine.launch(engine === chromium ? {
    channel: process.env.PLAYWRIGHT_CHANNEL,
    // Linux font hinting rounds glyph widths, which wraps text that fits on phones and Macs.
    args: ["--font-render-hinting=none"],
  } : {});
});
after(() => browser?.close());

async function open(t, path = "/", width = 390, { beforeNavigate, hasTouch = false } = {}) {
  const page = await browser.newPage({ baseURL, viewport: { width, height: 844 }, reducedMotion: "reduce", hasTouch });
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
  // Keyboard shortcuts attach during hydration, which can finish after the load event.
  if (path === "/" && !beforeNavigate) {
    await page.locator(".portfolio-views").filter({ hasText: "1 view" }).waitFor();
  }
  return page;
}

test("education keeps a shared text edge and centers the desktop icon", async t => {
  const page = await open(t);
  for (const width of [280, 320, 360, 375, 390, 430, 520, 540, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const aligned = await page.locator(".education-entry").evaluateAll(entries => entries.map(entry => {
      const card = entry.getBoundingClientRect();
      const icon = entry.querySelector(".icon-tile").getBoundingClientRect();
      const labels = Array.from(entry.querySelectorAll(".education-details span"), el => el.getBoundingClientRect());
      const left = entry.querySelector("h3").getBoundingClientRect().left;
      return left === entry.querySelector("p").getBoundingClientRect().left &&
        left === labels[0].left &&
        labels.every(label => innerWidth < 320 ? label.left === left : label.top === labels[0].top) &&
        (innerWidth <= 520 ? icon.width === 0 :
          icon.width > 0 && Math.abs(icon.top + icon.height / 2 - card.top - card.height / 2) < 1);
    }));
    assert.ok(aligned.length && aligned.every(Boolean), `Education card at ${width}px`);
  }
});

test("section titles and contact details stay aligned across breakpoints", async t => {
  const page = await open(t);
  for (const width of [320, 374, 375, 390, 410, 620, 621, 680, 701, 1099, 1100]) {
    await page.setViewportSize({ width, height: 844 });
    const offset = await page.locator(".education-section .section-heading").evaluate(heading => {
      const bounds = heading.getBoundingClientRect();
      const title = heading.querySelector("h2").getBoundingClientRect();
      return innerWidth >= 375 && innerWidth < 1100
        ? bounds.right - title.right
        : title.left - bounds.left;
    });
    assert.ok(Math.abs(offset) < 1, `Education title at ${width}px`);
    const wrapped = await page.locator(".contact-method-value, .profile-overview li:not(:last-child), .profile-overview a").evaluateAll(items =>
      items.filter(item => {
        const range = document.createRange();
        range.selectNodeContents(item);
        return range.getBoundingClientRect().height > 2 * parseFloat(getComputedStyle(item).fontSize);
      }).map(item => item.textContent));
    assert.deepEqual(wrapped, [], `Wrapped details at ${width}px`);
  }
});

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
      const clipped = await page.locator("main a:visible, header a:visible, header button:visible, table").evaluateAll(nodes =>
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

test("both Lighthouse comparisons load and open their full-size images", async t => {
  const page = await open(t, "/case-studies/lighthouse");
  const reports = page.locator("#wehub figure a img");
  assert.equal(await reports.count(), 2);
  for (const report of await reports.all()) {
    await report.scrollIntoViewIfNeeded();
    const href = await report.evaluate(async img => {
      await img.decode();
      return img.closest("a").href;
    });
    const image = await page.request.get(href);
    assert.equal(image.status(), 200);
    assert.match(image.headers()["content-type"], /^image\/webp/);
  }
});

test("Tab continues in the selected section after keyboard navigation", async t => {
  const page = await open(t);
  for (const section of ["projects", "experience", "contact"]) {
    await page.locator(`.portfolio-nav a[href="#${section}"]`).press("Enter");
    await page.waitForURL(`**/#${section}`);
    await page.keyboard.press(tabKey);
    assert.equal(await page.locator(":focus").evaluate(el => el.closest("section")?.id), section);
  }
});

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

test("Cloud and Development each appear once with all certificates visible", async t => {
  const page = await open(t, "/#certifications", 320);
  const section = page.locator("#certifications");
  assert.deepEqual(await section.locator("h3").allTextContents(), ["Cloud", "Development"]);
  const urls = await section.locator(".certification-link:visible").evaluateAll(items => items.map(link => link.href));
  assert.equal(new Set(urls).size, urls.length);
  assert.equal(await section.locator(".section-count").innerText(), `(${urls.length})`);
  for (const [group, issuer] of [["Cloud", "Anthropic"], ["Development", "Udacity"]]) {
    const list = section.getByRole("list", { name: group, exact: true });
    assert.ok(await list.locator(".certification-issuer").filter({ hasText: issuer }).count() > 0);
  }
});

test("project summaries stay concise and measurements appear only after expansion", async t => {
  const page = await open(t, "/#projects", 375);
  const cards = page.locator(".project");
  assert.ok(await cards.count() > 0);
  for (const card of await cards.all()) {
    const summary = card.locator("summary");
    assert.doesNotMatch(await summary.innerText(), /staging|lighthouse|local sqlite|→|\bLCP\b/i);
    assert.equal(await summary.locator("time").count(), 0);
    assert.equal(await card.locator(".project-details").isVisible(), false);
    await summary.click();
    assert.ok(await card.locator(".project-case-study").isVisible());
    assert.ok(await card.locator(".project-links time").isVisible());
    const tools = await card.locator(".project-stack dl > div").all();
    assert.ok(tools.length > 0);
    for (const tool of tools) {
      const badge = tool.locator(".project-tool");
      assert.ok((await badge.innerText()).trim());
      assert.equal(await badge.evaluate(el => getComputedStyle(el).borderWidth), "0px");
      assert.ok(await badge.locator("img, svg").isVisible());
      assert.ok((await tool.locator("dd").innerText()).trim());
    }
    await summary.click();
  }
});

test("project badges stay uniform and align with their explanations", async t => {
  const page = await open(t, "/#projects");
  for (const summary of await page.locator(".project-summary").all()) await summary.click();
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390, 520, 521, 768, 890, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const rows = await page.locator(".project-tool").evaluateAll(badges => badges.map(badge => {
      const box = badge.getBoundingClientRect();
      // A wrapped label can fit horizontally while still occupying two lines.
      const label = document.createRange();
      label.selectNodeContents(badge.lastChild);
      const text = badge.closest("dt").nextElementSibling.getBoundingClientRect();
      return {
        name: badge.innerText,
        // Firefox reports tiny floating-point differences that depend on page position.
        size: [box.width, box.height].map(value => Math.round(value * 100) / 100),
        fits: label.getClientRects().length === 1 && badge.scrollWidth <= badge.clientWidth,
        centered: Math.abs(box.top + box.height / 2 - text.top - text.height / 2) < 1,
        stacked: text.top >= box.bottom && Math.abs(text.left - box.left) < 1,
      };
    }));
    assert.ok(rows.length);
    for (const row of rows) {
      const context = row.name + " at " + width + "px";
      assert.deepEqual(row.size, rows[0].size, context);
      assert.ok(row.fits && (width <= 520 ? row.stacked : row.centered), context);
    }
  }
});

test("project icons and actions stay centered on wrapped summaries, open or closed", async t => {
  const page = await open(t, "/#projects");
  await page.evaluate(() => document.fonts.ready);
  for (const expanded of [false, true]) {
    if (expanded) {
      for (const summary of await page.locator(".project-summary").all()) await summary.click();
    }
    for (const width of [320, 375, 390, 420, 421, 540, 620, 767, 768, 820, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      const errors = await page.locator(".project-entry").evaluateAll(entries => entries.flatMap(entry => {
        const box = selector => entry.querySelector(selector).getBoundingClientRect();
        const center = rect => rect.top + rect.height / 2;
        const summary = box(".project-summary");
        const controls = [".project-demo", ".project-chevron", ".project-symbol .icon-tile", ".project-heading"];
        return controls.filter(selector => {
          const rect = box(selector);
          return rect.width && Math.abs(center(rect) - center(summary)) > 1;
        });
      }));
      assert.deepEqual(errors, [], `${width}px, expanded=${expanded}`);
    }
  }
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

test("search keeps the page still while its own results can scroll", async t => {
  const page = await open(t, "/#projects", 1280);
  await page.locator(".search-trigger").click();
  const results = page.locator(".search-results");
  const start = await page.evaluate(() => scrollY);
  assert.ok(start > 0);
  await page.mouse.move(30, 500);
  await page.mouse.wheel(0, 400);
  await results.hover();
  await page.mouse.wheel(0, 200);
  await page.waitForFunction(() => document.querySelector(".search-results").scrollTop > 0);
  await page.keyboard.press("Escape");
  assert.equal(await page.evaluate(() => scrollY), start);
  await page.mouse.wheel(0, 240);
  await page.waitForFunction(y => scrollY > y, start);
});

test("short screens show a full result and arrow navigation lets users refine a query", async t => {
  const page = await open(t, "/", 320);
  await page.setViewportSize({ width: 320, height: 260 });
  await page.keyboard.press("Control+k");
  const input = page.getByRole("searchbox");
  await input.fill("pr");
  await input.press("ArrowDown");
  const first = page.locator(".search-result").first();
  const row = await first.boundingBox();
  const panel = await page.locator(".search-results").boundingBox();
  assert.ok(row.y >= panel.y && row.y + row.height <= panel.y + panel.height);
  await page.keyboard.type("oj");
  assert.equal(await input.inputValue(), "proj");
  await input.press("ArrowDown");
  await page.keyboard.press("Backspace");
  assert.equal(await input.inputValue(), "pro");
});

test("typing a second word after arrowing to a result preserves the space", async t => {
  const page = await open(t);
  await page.keyboard.press("Control+k");
  const input = page.getByRole("searchbox");
  await input.fill("tech");
  await input.press("ArrowDown");
  await page.keyboard.press("Space");
  await page.keyboard.type("stack");
  assert.equal(await input.inputValue(), "tech stack");
  assert.equal(await page.locator(".search-result").first().innerText(), "Tech stack");
});

test("search finds project evidence and punctuated technology names", async t => {
  const page = await open(t);
  await page.locator(".search-trigger").click();
  for (const [query, target] of [
    ["Lighthouse", "Projects"], ["Lighthouse case study", "Projects"],
    ["NodeJS", "Tech stack"], ["Node.js", "Tech stack"], ["NextJS", "Tech stack"],
  ]) {
    await page.getByRole("searchbox").fill(query);
    assert.equal(await page.locator(".search-result").first().innerText(), target, query);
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
    if (title === "FileStore") {
      await page.keyboard.press("Control+k");
      await page.getByRole("searchbox").fill("Lighthouse");
      await page.keyboard.press("Enter");
      await page.waitForURL("**/#projects");
    }
    const returnUrl = page.url();
    const project = page.locator(".project-entry").filter({ has: page.getByText(title, { exact: true }) });
    await project.locator("summary").click();
    const study = project.locator('.project-links a[href^="/case-studies/"]');
    await study.evaluate(link => link.scrollIntoView({ block: "center" }));
    await study.click();
    await page.waitForURL(baseURL + path);
    await page.locator("main h1").waitFor();
    assert.equal(await page.locator('main section a[target="_blank"]:not(.section-heading a)').count(), 0);
    assert.equal(page.context().pages().length, 1);
    await page.goBack();
    await page.waitForURL(returnUrl);
    await page.waitForFunction(name => {
      const summary = document.querySelector(".project[open] summary:focus");
      if (summary?.querySelector(".project-title")?.textContent !== name) return false;
      const { top, bottom } = summary.getBoundingClientRect();
      return top >= document.querySelector(".portfolio-header").getBoundingClientRect().bottom && bottom <= innerHeight;
    }, title);
  }
  await page.reload();
  assert.equal(await page.locator(".project[open]").count(), 0);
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

test("Back from Resources restores the current position after a case study", async t => {
  const page = await open(t);
  const entry = page.locator(".project-entry").last();
  await entry.locator("summary").click();
  await entry.locator(".project-links a").last().click();
  await page.waitForURL("**/case-studies/**");
  await page.goBack();
  await entry.locator("details[open]").waitFor();
  const browse = page.locator(".resources-browse");
  for (const selector of [".resources-browse", '.portfolio-nav a[href="/resources"]']) {
    await browse.evaluate(el => el.scrollIntoView({ block: "center" }));
    await page.locator(selector).click();
    await page.waitForURL("**/resources");
    await page.locator(".resources-index").waitFor();
    await page.goBack();
    await page.locator(selector + ":focus").waitFor();
    await page.waitForFunction(() => {
      const button = document.querySelector(".resources-browse");
      if (!button || !document.querySelector(".project[open]")) return false;
      const rect = button.getBoundingClientRect();
      return rect.top >= document.querySelector(".portfolio-header").getBoundingClientRect().bottom && rect.bottom <= innerHeight;
    });
  }
});

test("Back from Resources via search restores open cards, scroll and focus", async t => {
  const page = await open(t);
  await page.locator('.portfolio-nav a[href="#projects"]').click();
  await page.locator(".project-summary").first().click();
  await page.locator(".project-summary").last().click();
  const position = await page.locator(".resources-browse").evaluate(link => {
    link.scrollIntoView({ block: "center" });
    return window.scrollY;
  });
  await page.keyboard.press("Control+k");
  await page.getByRole("searchbox").fill("resources");
  await page.keyboard.press("Enter");
  await page.locator(".resources-index").waitFor();
  await page.goBack();
  await page.waitForURL("**/#projects");
  await page.locator(".search-trigger:focus").waitFor();
  assert.equal(await page.locator(".project[open]").count(), 2);
  assert.ok(Math.abs(await page.evaluate(() => scrollY) - position) < 2);
  assert.equal(await page.locator("dialog[open]").count(), 0);
  // Filtering remounts result links. It must not replay the previous Back action.
  await page.locator(".project-summary").last().click();
  await page.keyboard.press("Control+k");
  await page.getByRole("searchbox").fill("res");
  await page.locator('.search-result[href="/resources"]').waitFor();
  await page.keyboard.press("Escape");
  await page.locator(".search-dialog").waitFor({ state: "hidden" });
  assert.equal(await page.locator(".project[open]").count(), 1);
  await page.reload();
  assert.equal(await page.locator(".project[open]").count(), 0);
});

test("Browse resources stays in the current tab and reading links open in a new tab", async t => {
  const page = await open(t);
  const cards = page.locator(".resource-link");
  const previewCount = await cards.count();
  assert.ok(previewCount > 0);
  assert.equal(await page.locator('.resource-link[target="_blank"]').count(), previewCount);
  await page.locator(".resources-browse").click();
  await page.waitForURL(baseURL + "/resources");
  const libraryCount = await cards.count();
  assert.ok(libraryCount >= previewCount);
  assert.equal(await page.locator('.resource-link[target="_blank"]').count(), libraryCount);
  const rels = await cards.evaluateAll(links => links.map(link => link.getAttribute("rel") ?? ""));
  assert.ok(rels.every(rel => /\bnoopener\b/.test(rel) && /\bnoreferrer\b/.test(rel)));
  const article = await cards.first().getAttribute("href");
  // Exercise real popup navigation without relying on a third-party site.
  await page.context().route(article, route => route.fulfill({ contentType: "text/plain", body: "Test article" }));
  const [popup] = await Promise.all([page.waitForEvent("popup"), cards.first().click()]);
  await popup.waitForURL(article);
  assert.equal(page.url(), baseURL + "/resources");
  await popup.close();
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

test("resume opens separately and serves the current PDF", async t => {
  const page = await open(t);
  const pdf = await readFile("public/resume2.pdf");
  const view = page.locator(".profile-resume a[target='_blank']");
  // Engines without a PDF viewer may download the popup response before it commits.
  const [popup, response] = await Promise.all([
    page.waitForEvent("popup"),
    page.context().waitForEvent("response", {
      predicate: res => res.url() === baseURL + "/resume2.pdf" && res.request().isNavigationRequest(),
      timeout: 8000,
    }),
    view.click(),
  ]);
  assert.equal(page.url(), baseURL + "/");
  assert.equal(response.status(), 200);
  assert.equal(response.headers()["content-type"], "application/pdf");
  assert.doesNotMatch(response.headers()["content-disposition"] ?? "", /^attachment/i);
  if (engine === chromium && process.env.PLAYWRIGHT_CHANNEL === "chrome") {
    await popup.waitForURL(response.url(), { timeout: 8000 });
  }
  assert.deepEqual(await (await page.request.get(response.url())).body(), pdf);
  assert.deepEqual(await (await page.request.get("/resume.pdf")).body(), pdf);
});

test("both download actions return the current PDF with the requested filename", async t => {
  const page = await open(t);
  const pdf = await readFile("public/resume2.pdf");
  for (const selector of [".profile-resume", ".search-dialog"]) {
    if (selector === ".search-dialog") await page.getByRole("button", { name: /Search portfolio/ }).click();
    const [download] = await Promise.all([page.waitForEvent("download"), page.locator(selector + " a[download]").click()]);
    assert.equal(download.suggestedFilename(), "Rashmi's Resume.pdf");
    assert.deepEqual(await readFile(await download.path()), pdf);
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

test("short landscape calendars keep the focused date visible without scrolling the page", async t => {
  // August 2026 ends on the sixth calendar row.
  const days = Array.from({ length: 366 }, (_, index) => ({
    date: new Date(Date.UTC(2025, 7, 31 + index)).toISOString().slice(0, 10),
    contributions: 0, level: 0, commits: 0,
  }));
  const page = await open(t, "/", 640, {
    beforeNavigate: p => p.route("**/api/github-activity", route => route.fulfill({ json: days })),
  });
  await page.setViewportSize({ width: 640, height: 250 });
  const trigger = page.locator('.activity-date-trigger:has(time[datetime="2026-08-31"])');
  await trigger.evaluate(el => el.scrollIntoView({ block: "center" }));
  const start = await page.evaluate(() => scrollY);
  await trigger.click();
  const panel = page.locator(".activity-calendar-dialog");
  const focused = panel.locator(".activity-calendar-date:focus");
  for (const key of ["ArrowUp", "ArrowDown", "PageUp", "PageDown"]) {
    await page.keyboard.press(key);
    const date = await focused.boundingBox();
    const bounds = await panel.boundingBox();
    assert.ok(date.y >= bounds.y && date.y + date.height <= bounds.y + bounds.height, key);
  }
  await page.keyboard.press("Escape");
  await page.locator("html[data-activity-calendar-open]").waitFor({ state: "detached" });
  assert.equal(await page.evaluate(() => scrollY), start);
});

test("tapping a contribution updates its summary without covering it", async t => {
  const page = await open(t, "/", 390, { hasTouch: true });
  await page.waitForLoadState("networkidle");
  const selected = page.locator(".calendar-day[data-selected]");
  const last = Number(await selected.getAttribute("data-day"));
  const sunday = page.locator(`[data-day="${last - last % 7 - 7}"]`);
  const date = page.locator(".activity-date-result time");
  const start = await date.getAttribute("datetime");
  await sunday.tap();
  assert.notEqual(await date.getAttribute("datetime"), start);
  assert.equal(await page.locator(".activity-tooltip").count(), 0);
  await selected.press("ArrowLeft");
  await page.locator(".activity-tooltip").waitFor();
});

test("rotating the viewport keeps the GitHub selection and picker in view", async t => {
  const page = await open(t);
  await page.waitForLoadState("networkidle");
  const portrait = { width: 390, height: 844 };
  const landscape = { width: 844, height: 390 };
  const trigger = page.locator(".activity-date-trigger");
  await trigger.evaluate(button => button.scrollIntoView({ block: "center" }));
  for (let rotation = 0; rotation < 3; rotation++) {
    await page.setViewportSize(landscape);
    await page.waitForFunction(() => document.querySelector(".contribution-calendar").clientWidth > 600);
    await page.setViewportSize(portrait);
    await page.waitForFunction(() => {
      const grid = document.querySelector(".contribution-calendar");
      const { left, right } = grid.querySelector("[data-selected]").getBoundingClientRect();
      const box = grid.getBoundingClientRect();
      return innerWidth === 390 && left >= box.left && right <= box.right;
    });
  }
  for (const size of [landscape, portrait]) {
    await trigger.click();
    await page.setViewportSize(size);
    await page.locator(".activity-calendar-close").click();
    await page.waitForFunction(() => {
      const { top, bottom } = document.querySelector(".activity-date-trigger").getBoundingClientRect();
      return !document.querySelector("dialog[open]") &&
        top >= document.querySelector(".portfolio-header").getBoundingClientRect().bottom && bottom <= innerHeight;
    });
  }
});

test("a delayed activity refresh preserves the selected date and open month", { timeout: 30000 }, async t => {
  const snapshot = require("../src/data/github-contributions.json");
  const days = snapshot.weeks.flat().map(([contributions, level], i) => ({
    date: new Date(Date.parse(snapshot.start) + (i + 7) * 86400000).toISOString().slice(0, 10),
    contributions, level, commits: null,
  }));
  const pending = Promise.withResolvers();
  const page = await open(t, "/", 390, {
    beforeNavigate: p => p.route("**/api/github-activity", route => pending.resolve(route)),
  });
  const request = await pending.promise;
  await page.getByRole("button", { name: "Previous day" }).click();
  const selected = page.locator(".activity-date-result time");
  const original = await selected.getAttribute("datetime");
  await page.locator(".activity-date-trigger").click();
  await page.keyboard.press("PageUp");
  const focused = page.locator(".activity-calendar-date:focus");
  const focusedDate = async () => (await focused.getAttribute("aria-label")).split(", ").slice(0, -1).join(", ");
  const day = await focusedDate();
  const summary = page.locator(".activity-summary");
  const summaryHeight = (await summary.boundingBox()).height;
  await request.fulfill({ json: days });
  await summary.filter({ hasText: "Saved snapshot" }).waitFor({ state: "hidden" });
  assert.equal((await summary.boundingBox()).height, summaryHeight);
  assert.ok(await page.locator(".activity-calendar-dialog").isVisible());
  assert.equal(await selected.getAttribute("datetime"), original);
  assert.equal(await focusedDate(), day);
  await page.getByRole("button", { name: "Latest date" }).click();
  assert.equal(await selected.getAttribute("datetime"), days.at(-1).date);
});

test("Back unlocks the calendar and restores the previous section", async t => {
  const page = await open(t);
  await page.locator('.portfolio-nav a[href="#projects"]').click();
  await page.waitForURL("**/#projects");
  await page.keyboard.press("Control+k");
  await page.getByRole("searchbox").fill("activity");
  await page.keyboard.press("Enter");
  await page.waitForURL("**/#activity");
  await page.locator(".activity-date-trigger").click();
  await page.locator(".activity-calendar-dialog[open]").waitFor();
  await page.goBack();
  await page.waitForURL("**/#projects");
  await page.waitForFunction(() => {
    const top = document.querySelector("#projects").getBoundingClientRect().top;
    return !document.querySelector("dialog[open], html[data-activity-calendar-open]") &&
      top >= document.querySelector(".portfolio-header").getBoundingClientRect().bottom && top < innerHeight;
  });
});

test("rapid calendar reopen ignores the previous queued close", async t => {
  const page = await open(t);
  await page.locator(".activity-date-trigger").click();
  await page.evaluate(() => {
    document.querySelector(".activity-calendar-dialog").close();
    document.querySelector(".activity-date-trigger").click();
  });
  await page.keyboard.press("PageUp");
  await page.locator(".activity-calendar-grid:not([inert]) button:focus").waitFor();
  assert.equal(await page.locator("html[data-activity-calendar-open]").count(), 1);
});

test("activity tooltip remains readable beneath the sticky header", async t => {
  // Keep the hovered date stable. A live refresh can replace the first week mid-hover.
  const page = await open(t, "/", 1280, {
    beforeNavigate: p => p.route("**/api/github-activity", route => route.fulfill({ status: 503 })),
  });
  await page.locator(".portfolio-views").filter({ hasText: "1 view" }).waitFor();
  const cell = page.locator('button.calendar-day[data-day="0"]');
  await cell.evaluate(el => window.scrollTo({ top: scrollY + el.getBoundingClientRect().top - 100, behavior: "instant" }));
  await cell.hover();
  const tooltip = page.locator(".activity-tooltip");
  await tooltip.waitFor({ state: "visible" });
  const tip = await tooltip.boundingBox();
  const header = await page.locator(".portfolio-header").boundingBox();
  assert.ok(tip.y >= header.y + header.height);
});

test("malformed activity data leaves the saved calendar usable", async t => {
  const page = await open(t, "/", 390, {
    beforeNavigate: p => p.route("**/api/github-activity", route => route.fulfill({ json: [{ error: "unavailable" }] })),
  });
  await page.waitForLoadState("networkidle");
  await page.locator(".activity-date-trigger").click();
  assert.ok(await page.locator(".activity-calendar-date:focus").isVisible());
  assert.match(await page.locator(".activity-summary").innerText(), /Saved snapshot/);
});

for (const picker of [false, true]) {
  test(`rolling activity preserves keyboard focus when the oldest week expires in the ${picker ? "picker" : "grid"}`, async t => {
    const snapshot = require("../src/data/github-contributions.json");
    const days = snapshot.weeks.flat().map(([contributions, level], i) => ({
      date: new Date(Date.parse(snapshot.start) + (i + 7) * 86400000).toISOString().slice(0, 10),
      contributions, level, commits: null,
    }));
    const pending = Promise.withResolvers();
    const page = await open(t, "/", 390, {
      beforeNavigate: p => p.route("**/api/github-activity", route => pending.resolve(route)),
    });
    const request = await pending.promise;
    await page.locator("button.calendar-day[data-selected]").press("Home");
    if (picker) await page.locator(".activity-date-trigger").click();
    await request.fulfill({ json: days });
    await page.locator(".activity-summary").filter({ hasText: "Saved snapshot" }).waitFor({ state: "hidden" });
    const attr = picker ? "data-picker-day" : "data-day";
    const focus = page.locator("button[" + attr + "]:focus");
    assert.equal(await focus.getAttribute(attr), "0");
    await page.keyboard.press(picker ? "ArrowRight" : "ArrowDown");
    assert.equal(await focus.getAttribute(attr), "1");
  });
}

test("Back closes open search and Forward restores the destination for keyboard navigation", async t => {
  const page = await open(t);
  for (const section of ["projects", "contact"]) {
    await page.keyboard.press("Control+k");
    await page.getByRole("searchbox").fill(section);
    await page.keyboard.press("Enter");
    await page.waitForURL("**/#" + section);
  }
  await page.keyboard.press("Control+k");
  await page.getByRole("searchbox").fill("tech");
  await page.goBack();
  await page.waitForURL("**/#projects");
  await page.locator(".search-dialog").waitFor({ state: "hidden" });
  await page.goForward();
  await page.waitForURL("**/#contact");
  await page.locator("#contact:focus").waitFor();
  await page.keyboard.press(tabKey);
  assert.equal(await page.locator(":focus").evaluate(el => el.closest("section")?.id), "contact");
});

test("Forward and Back respect project changes after returning from a case study", async t => {
  const page = await open(t);
  const entry = page.locator(".project-entry").last();
  await entry.locator("summary").click();
  await entry.locator(".project-links a").last().click();
  await page.waitForURL("**/case-studies/**");
  await page.goBack();
  await entry.locator("details[open] summary:focus").waitFor();
  await entry.locator("summary").click();
  await page.goForward();
  await page.waitForURL("**/case-studies/**");
  await page.goBack();
  await entry.locator("summary:focus").waitFor();
  assert.equal(await page.locator(".project[open]").count(), 0);
});

test("contact copy handles denied access, retry and the correct email and phone values", async t => {
  const page = await open(t);
  await page.evaluate(() => {
    window.copiedValues = [];
    Object.defineProperty(navigator, "clipboard", {
      value: {
        async writeText(value) {
          if (!window.allowCopy) throw new Error("Permission denied");
          window.copiedValues.push(value);
        },
      },
    });
  });
  const methods = page.locator(".contact-method");
  await methods.first().locator("button").click();
  await methods.first().locator(".contact-copy-message").waitFor();
  await page.evaluate(() => { window.allowCopy = true; });
  const expected = [];
  for (const row of await methods.all()) {
    expected.push((await row.locator("a").getAttribute("href")).split(":")[1]);
    await row.locator("button").click();
    await row.getByRole("button", { name: /^Copied/ }).waitFor();
  }
  assert.equal(await page.locator(".contact-copy-message").count(), 0);
  assert.deepEqual(await page.evaluate(() => window.copiedValues), expected);
});

test("invalid saved visitor data recovers and refreshing only reads the counter", async t => {
  const requests = [];
  const page = await open(t, "/", 390, {
    beforeNavigate: async p => {
      await p.addInitScript(() => {
        if (!localStorage.getItem("portfolio-visitor")) localStorage.setItem("portfolio-visitor", "invalid");
      });
      await p.route("**/api/views", route => {
        const req = route.request();
        const id = req.headers()["idempotency-key"];
        requests.push(req.method());
        if (req.method() === "POST" && !/^[0-9a-f-]{36}$/.test(id)) return route.fulfill({ status: 400 });
        return route.fulfill({ json: { views: 1234 } });
      });
    },
  });
  const counter = page.locator(".portfolio-views");
  await counter.filter({ hasText: "1,234 views" }).waitFor();
  await page.reload();
  await counter.filter({ hasText: "1,234 views" }).waitFor();
  assert.deepEqual(requests, ["POST", "GET"]);
});

test("a malformed counter response cannot claim a successful visit", async t => {
  const requests = [];
  const page = await open(t, "/", 390, {
    beforeNavigate: p => p.route("**/api/views", route => {
      requests.push(route.request().method());
      return route.fulfill({ json: requests.length === 1 ? {} : { views: 1 } });
    }),
  });
  await page.waitForLoadState("networkidle");
  assert.equal(await page.evaluate(() => localStorage.getItem("portfolio-visitor-recorded")), null);
  assert.doesNotMatch(await page.locator(".portfolio-views").innerText(), /NaN/);
  await page.reload();
  await page.locator(".portfolio-views").filter({ hasText: "1 view" }).waitFor();
  assert.deepEqual(requests, ["POST", "POST"]);
});

test("date picker advances once per wheel gesture and follows swipe direction", async t => {
  const page = await open(t);
  const trigger = page.locator(".activity-date-trigger");
  await trigger.evaluate(el => el.scrollIntoView({ block: "center" }));
  const start = await page.evaluate(() => scrollY);
  await trigger.click();
  const dialog = page.locator(".activity-calendar-dialog");
  const month = page.locator(".activity-calendar-header span");
  const initial = await month.innerText();
  const wheel = (x, y) => dialog.evaluate((panel, [dx, dy]) => {
    for (let i = 0; i < 5; i++) panel.dispatchEvent(new WheelEvent("wheel", {
      bubbles: true, cancelable: true, deltaX: dx, deltaY: dy,
    }));
  }, [x, y]);
  const swipe = distance => dialog.evaluate((panel, offset) => {
    const box = panel.getBoundingClientRect();
    for (const [type, delta] of [["pointerdown", 0], ["pointerup", offset]]) {
      panel.dispatchEvent(new PointerEvent(type, {
        bubbles: true, pointerType: "touch", pointerId: 1, isPrimary: true,
        clientX: box.left + 100 + delta, clientY: box.top + 130,
      }));
    }
  }, distance);
  await wheel(-80, 0);
  const previous = await month.innerText();
  assert.notEqual(previous, initial);
  await page.waitForTimeout(260); // a second wheel gesture after the trackpad settles
  await wheel(-80, 0);
  const earlier = await month.innerText();
  assert.notEqual(earlier, previous);
  await wheel(0, 120);
  assert.equal(await month.innerText(), earlier);
  await swipe(-72);
  assert.equal(await month.innerText(), previous);
  await swipe(72);
  assert.equal(await month.innerText(), earlier);
  await swipe(-72);
  await swipe(-72);
  assert.equal(await month.innerText(), initial);
  await page.keyboard.press("Escape");
  await page.locator("html[data-activity-calendar-open]").waitFor({ state: "detached" });
  assert.equal(await page.evaluate(() => scrollY), start);
});
