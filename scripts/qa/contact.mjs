/**
 * Contact Summit QA (phase 4): end-to-end form tests against mock services.
 *
 *   npm run build && npm run qa:contact
 *
 * Starts a mock server (Resend, Slack, CRM, Brevo) and two production servers:
 *   :3100 — wired to the mocks (the happy paths, spam traps, rate limit)
 *   :3101 — production with NO channels configured (must refuse, never lose a lead)
 * Drives real forms in headless Chrome (the brief is the fill-in note, BriefLetter.tsx) and checks exactly what each service received.
 * Output: docs/qa/contact/*.png and report.json
 */
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import puppeteer from "puppeteer-core";
import { detailRoutes } from "./routes.mjs";

const OUT = path.resolve("docs/qa/contact");
const MOCK_PORT = 4010;
const CHROME =
  process.env.CHROME_PATH ??
  ["C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome"].find(Boolean);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (run, name, pass, detail = "") => {
  results.push({ run, name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"}  [${run}] ${name}${detail ? ` — ${detail}` : ""}`);
};

/* ------------------------------------------------------------------ mock services */
let received = [];
// Upstash Redis REST mock (rate limiting shared across server instances).
const redisStore = new Map();
const redisCalls = [];
function redisPipeline(cmds) {
  return cmds.map(([cmd, key, arg]) => {
    redisCalls.push(cmd);
    if (cmd === "INCR") {
      const n = (redisStore.get(key) ?? 0) + 1;
      redisStore.set(key, n);
      return { result: n };
    }
    if (cmd === "PEXPIRE") return { result: Number(arg) > 0 ? 1 : 0 };
    return { error: `unsupported ${cmd}` };
  });
}
const mock = createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    let json = null;
    try {
      json = JSON.parse(body);
    } catch {
      /* not JSON */
    }
    if (req.url === "/redis/pipeline") {
      const authed = req.headers.authorization === "Bearer test-token";
      res.writeHead(authed ? 200 : 401, { "content-type": "application/json" });
      res.end(JSON.stringify(authed ? redisPipeline(json ?? []) : { error: "unauthorized" }));
      return;
    }
    received.push({ path: req.url, headers: req.headers, body: json });
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ id: `mock-${received.length}` }));
  });
});
await new Promise((r) => mock.listen(MOCK_PORT, "127.0.0.1", r));
const mockUrl = `http://127.0.0.1:${MOCK_PORT}`;
const reset = () => (received = []);
const waitFor = async (pred, ms = 6000) => {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    if (pred()) return true;
    await sleep(100);
  }
  return false;
};

/* ------------------------------------------------------------------ servers */
function startServer(port, env) {
  const child = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-p", String(port)],
    {
      env: { ...process.env, NODE_ENV: "production", ...env },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  let log = "";
  child.stdout.on("data", (d) => (log += d));
  child.stderr.on("data", (d) => (log += d));
  return {
    child,
    logs: () => log,
    ready: async () => {
      for (let i = 0; i < 60; i++) {
        try {
          const r = await fetch(`http://localhost:${port}/contact`);
          if (r.ok) return;
        } catch {
          /* not yet */
        }
        await sleep(500);
      }
      throw new Error(`server :${port} did not start\n${log}`);
    },
  };
}

const wired = startServer(3100, {
  RESEND_API_KEY: "test-key",
  RESEND_API_URL: `${mockUrl}/resend`,
  CONTACT_FROM_EMAIL: "Pinnacle Test <hello@example.test>",
  CONTACT_TO_EMAIL: "team@example.test",
  SLACK_WEBHOOK_URL: `${mockUrl}/slack`,
  CRM_WEBHOOK_URL: `${mockUrl}/crm`,
  CRM_WEBHOOK_SECRET: "s3cret",
  BREVO_API_KEY: "test-key",
  BREVO_LIST_ID: "7",
  BREVO_API_URL: `${mockUrl}/brevo`,
  DECK_URL: "https://example.test/pinnacle-capabilities.pdf",
  CAREERS_TO_EMAIL: "careers@example.test",
  UPSTASH_REDIS_REST_URL: `${mockUrl}/redis`,
  UPSTASH_REDIS_REST_TOKEN: "test-token",
});
const bare = startServer(3101, {
  RESEND_API_KEY: "",
  SLACK_WEBHOOK_URL: "",
  CRM_WEBHOOK_URL: "",
  CONTACT_DRY_RUN: "",
});

await mkdir(OUT, { recursive: true });
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });

async function newPage({ width = 1280, height = 900, mobile = false, js = true } = {}) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport({ width, height, isMobile: mobile, hasTouch: mobile });
  await page.setJavaScriptEnabled(js);
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  return { page, ctx, errors };
}

const shot = (page, name) =>
  page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: false });
// The brief is a note: one sentence with blanks (components/contact/BriefLetter.tsx).
// Choices open a small menu; pick an option by its visible label.
async function pick(page, kind, labels) {
  await page.click(`[data-pick="${kind}"] > button`);
  await sleep(150);
  for (const label of [].concat(labels)) {
    await page.evaluate(
      (kind, label) =>
        [...document.querySelectorAll(`[data-pick="${kind}"] [data-option]`)]
          .find((b) => b.textContent.trim() === label)
          ?.click(),
      kind,
      label,
    );
    await sleep(80);
  }
  await page.keyboard.press("Escape");
  await sleep(100);
}
const sendNote = (page) => page.click('button[type=submit][data-cta-location="contact-brief"]');

async function fillBrief(page, { budget = "₹20L+" } = {}) {
  await page.type("input[name=name]", "Test Climber");
  await page.type("input[name=company]", "Clay & Co");
  await pick(page, "types", ["Website", "E-commerce"]);
  await page.type(
    "input[name=about]",
    "We sell handmade ceramics and need a fast, beautiful store that tells our story.",
  );
  await pick(page, "budget", budget);
  await pick(page, "timeline", "1–3 months");
  await page.type("input[name=email]", "climber@example.test");
  await sleep(300);
}

const BASE = "http://localhost:3100";

try {
  await Promise.all([wired.ready(), bare.ready()]);

  /* ---------------------------------------------------------- brief: happy path */
  {
    const run = "brief";
    reset();
    const { page, ctx, errors } = await newPage();
    await page.goto(`${BASE}/contact`, { waitUntil: "networkidle0" });
    check(
      run,
      "the brief is one sentence with blanks",
      await page.evaluate(() => !!document.querySelector(".letter-note input[name=name]")),
    );
    await shot(page, "1-brief-note");

    // Validation: sending an empty note points at the first blank.
    await sendNote(page);
    await sleep(300);
    const err1 = await page.evaluate(() => ({
      msg: document.body.innerText.includes("Please tell us your name"),
      focus: document.activeElement?.getAttribute("name"),
    }));
    check(
      run,
      "empty note shows an error and focuses the first blank",
      err1.msg && err1.focus === "name",
      JSON.stringify(err1),
    );

    await fillBrief(page);
    await shot(page, "2-brief-filled");

    // Consent is required.
    await sendNote(page);
    await sleep(400);
    check(
      run,
      "Send without consent is blocked",
      await page.evaluate(() => document.body.innerText.includes("Please agree")),
    );

    await page.click("input[name=consent]");
    await sendNote(page);
    const delivered = await waitFor(() => received.length >= 4);
    const paths = received.map((r) => r.path).sort();
    check(run, "delivers to team email, auto-reply, CRM and Slack", delivered, paths.join(", "));

    const emails = received.filter((r) => r.path === "/resend/emails");
    const team = emails.find((e) => e.body?.to?.[0] === "team@example.test");
    const auto = emails.find((e) => e.body?.to?.[0] === "climber@example.test");
    check(
      run,
      "team email has the brief and reply-to",
      !!team &&
        team.body.reply_to === "climber@example.test" &&
        team.body.html.includes("handmade ceramics"),
    );
    check(
      run,
      "auto-reply goes to the client with next steps + Dot signature",
      !!auto &&
        auto.body.html.includes("What happens next") &&
        auto.body.html.includes("/email/dot.png"),
    );
    check(
      run,
      "Resend called with the API key",
      emails.every((e) => e.headers.authorization === "Bearer test-key"),
    );

    const crm = received.find((r) => r.path === "/crm");
    check(
      run,
      "CRM payload is complete and signed",
      crm?.headers["x-webhook-secret"] === "s3cret" &&
        crm.body.email === "climber@example.test" &&
        crm.body.budget === "inr-20l-plus" &&
        crm.body.projectTypes.join() === "website,ecommerce" &&
        crm.body.consent?.given === true,
    );
    const slack = received.find((r) => r.path === "/slack");
    check(
      run,
      "high-value lead flagged in Slack (call within 2 hours)",
      !!slack && slack.body.text.includes("High-value"),
      slack?.body?.text,
    );

    await page
      .waitForFunction(() => location.pathname === "/contact/thank-you", { timeout: 8000 })
      .catch(() => {});
    const url = new URL(page.url());
    check(
      run,
      "lands on the thank-you page with a reference",
      url.pathname === "/contact/thank-you" &&
        /^PB-\d{6}-[A-Z0-9]{4}$/.test(url.searchParams.get("ref") ?? ""),
      page.url(),
    );
    await sleep(1500);
    check(
      run,
      "thank-you shows the note as a postcard",
      await page.evaluate(() =>
        document.querySelector(".postcard-back")?.textContent.includes("Test Climber"),
      ),
    );
    await sleep(1500);
    await shot(page, "3-thank-you");
    check(
      run,
      "draft cleared after sending",
      (await page.evaluate(() => localStorage.getItem("pn-brief-draft"))) === null,
    );
    check(run, "no console or page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
    await ctx.close();
  }

  /* ---------------------------------------------------------- brief: lower-value lead not flagged */
  {
    const run = "brief-scoring";
    reset();
    const { page, ctx } = await newPage();
    await page.goto(`${BASE}/contact`, { waitUntil: "networkidle0" });
    await fillBrief(page, { budget: "Under ₹1L" });
    await page.click("input[name=consent]");
    await sleep(3200);
    await sendNote(page);
    await waitFor(() => received.some((r) => r.path === "/slack"));
    const slack = received.find((r) => r.path === "/slack");
    check(
      run,
      "small-budget lead is not flagged high-value",
      !!slack && !slack.body.text.includes("High-value"),
      slack?.body?.text,
    );
    await ctx.close();
  }

  /* ---------------------------------------------------------- draft save */
  {
    const run = "draft";
    const { page, ctx } = await newPage();
    await page.goto(`${BASE}/contact`, { waitUntil: "networkidle0" });
    await page.type("input[name=name]", "Draft Person");
    await page.type("input[name=about]", "An app for climbers to log their routes and share them.");
    await sleep(600);
    await page.reload({ waitUntil: "networkidle0" });
    await sleep(500);
    const back = await page.evaluate(() => ({
      name: document.querySelector("input[name=name]")?.value,
      about: document.querySelector("input[name=about]")?.value,
    }));
    check(
      run,
      "progress is saved and restored after leaving",
      back.name === "Draft Person" && back.about?.startsWith("An app for climbers"),
      JSON.stringify(back),
    );
    await ctx.close();
  }

  /* ---------------------------------------------------------- spam traps */
  {
    const run = "spam";
    reset();
    const { page, ctx } = await newPage();
    await page.goto(`${BASE}/contact`, { waitUntil: "networkidle0" });
    await fillBrief(page);
    await page.click("input[name=consent]");
    await page.$eval("input[name=website]", (i) => (i.value = "http://spam.example"));
    await sleep(3200);
    await sendNote(page);
    await sleep(2500);
    check(
      run,
      "honeypot: bot sees success, nothing is delivered",
      received.length === 0,
      `${received.length} requests`,
    );
    await ctx.close();

    const p2 = await newPage();
    await p2.page.goto(`${BASE}/contact`, { waitUntil: "networkidle0" });
    await fillBrief(p2.page);
    await p2.page.click("input[name=consent]");
    await p2.page.$eval("input[name=startedAt]", (i) => (i.value = String(Date.now())));
    await sendNote(p2.page);
    await sleep(2500);
    check(
      run,
      "time trap: an instant submission is dropped",
      received.length === 0,
      `${received.length} requests`,
    );
    await p2.ctx.close();
  }

  /* ---------------------------------------------------------- home quick form + rate limit */
  {
    const run = "home-quick";
    reset();
    const { page, ctx, errors } = await newPage();
    await page.goto(`${BASE}/work`, { waitUntil: "networkidle0" });
    await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
    await page.evaluate(() => document.getElementById("summit").scrollIntoView());
    await sleep(3500);
    const form = "#summit form";
    await page.type(`${form} input[name=name]`, "Quick Tester");
    await page.type(`${form} input[name=email]`, "quick@example.test");
    await page.type(`${form} input[name=what]`, "A portfolio site");
    await page.click(`${form} input[name=consent]`);
    await page.click(`${form} button[type=submit]`);
    const ok = await waitFor(() => received.length >= 4);
    check(
      run,
      "quick enquiry delivered to all channels",
      ok,
      received.map((r) => r.path).join(", "),
    );
    await sleep(800);
    const celebrated = await page.evaluate(
      () =>
        document.getElementById("summit").hasAttribute("data-celebrate") &&
        document.body.innerText.includes("You reached the summit"),
    );
    check(run, "success: pyramid glows, Dot celebrates, thank-you message", celebrated);
    await shot(page, "4-home-quick-success");
    check(run, "no console or page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
    await ctx.close();

    // 5 per 10 minutes per visitor: four more succeed, the sixth is refused.
    const outcomes = [];
    for (let i = 0; i < 5; i++) {
      const p = await newPage();
      await p.page.goto(`${BASE}/work`, { waitUntil: "networkidle0" });
      await p.page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
      await p.page.$eval(
        `${form} input[name=startedAt]`,
        (el) => (el.value = String(Date.now() - 10000)),
      );
      await p.page.type(`${form} input[name=name]`, `Burst ${i}`);
      await p.page.type(`${form} input[name=email]`, `burst${i}@example.test`);
      await p.page.type(`${form} input[name=what]`, "Spam burst");
      await p.page.click(`${form} input[name=consent]`);
      await p.page.click(`${form} button[type=submit]`);
      await sleep(2000);
      outcomes.push(
        await p.page.evaluate(() =>
          document.body.innerText.includes("Please wait a few minutes")
            ? "limited"
            : document.body.innerText.includes("You reached the summit")
              ? "ok"
              : "?",
        ),
      );
      await p.ctx.close();
    }
    check(
      run,
      "rate limit: 6th enquiry in 10 minutes is refused",
      outcomes.join() === "ok,ok,ok,ok,limited",
      outcomes.join(","),
    );
    check(
      run,
      "rate limit is shared through Redis (Upstash REST)",
      redisCalls.includes("INCR") && redisCalls.includes("PEXPIRE"),
      `${redisCalls.length} Redis commands`,
    );
  }

  /* ---------------------------------------------------------- newsletter */
  {
    const run = "newsletter";
    reset();
    const { page, ctx } = await newPage();
    await page.goto(`${BASE}/work`, { waitUntil: "networkidle0" });
    await sleep(3200);
    const f = "footer form";
    await page.type(`${f} input[name=email]`, "reader@example.test");
    await page.click(`${f} input[name=consent]`);
    await page.click(`${f} button[type=submit]`);
    const ok = await waitFor(() => received.some((r) => r.path === "/brevo/contacts"));
    const sub = received.find((r) => r.path === "/brevo/contacts");
    check(
      run,
      "subscriber added to the Brevo list",
      ok && sub.body.email === "reader@example.test" && sub.body.listIds[0] === 7,
    );
    await sleep(500);
    check(
      run,
      "confirmation shown",
      await page.evaluate(() => document.body.innerText.includes("You’re on the list")),
    );
    await ctx.close();
  }

  // The capabilities deck form is off the site until the PDF exists (DeckRequest.tsx).

  /* ---------------------------------------------------------- job application */
  if ((await detailRoutes(BASE)).job) {
    const run = "careers";
    reset();
    const { page, ctx, errors } = await newPage();
    await page.goto(`${BASE}${(await detailRoutes(BASE)).job}`, { waitUntil: "networkidle0" });
    await sleep(3200);
    const f = "form:has(input[name=portfolio])";
    await page.type(`${f} input[name=name]`, "Ada Applicant");
    await page.type(`${f} input[name=email]`, "ada@example.test");
    await page.type(`${f} input[name=portfolio]`, "not-a-link");
    await page.type(
      `${f} textarea[name=message]`,
      "I design and build interfaces with care and love motion.",
    );
    await page.click(`${f} input[name=consent]`);
    await page.click(`${f} button[type=submit]`);
    await sleep(1500);
    check(
      run,
      "invalid portfolio link is rejected with a clear message",
      await page.evaluate(() => document.body.innerText.includes("Add a link to your portfolio")),
    );
    // Everything else the applicant typed must still be there after the error.
    const kept = await page.$eval(`${f} input[name=name]`, (i) => i.value);
    check(
      run,
      "fields keep their values after a validation error",
      kept === "Ada Applicant",
      `name field: "${kept}"`,
    );
    await page.$eval(`${f} input[name=portfolio]`, (i) => (i.value = ""));
    await page.type(`${f} input[name=portfolio]`, "https://ada.example.test");
    await page.click(`${f} button[type=submit]`);
    await waitFor(() => received.some((r) => r.body?.to?.[0] === "careers@example.test"));
    const team = received.find((r) => r.body?.to?.[0] === "careers@example.test");
    check(
      run,
      "application goes to the careers inbox",
      !!team && team.body.html.includes("ada.example.test"),
    );
    check(run, "applications never enter the sales CRM", !received.some((r) => r.path === "/crm"));
    check(
      run,
      "applicant gets a thank-you email",
      received.some((r) => r.body?.to?.[0] === "ada@example.test"),
    );
    check(run, "no console or page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
    await ctx.close();
  }

  /* ---------------------------------------------------------- no JavaScript */
  {
    const run = "no-js";
    reset();
    const { page, ctx } = await newPage({ js: false });
    await page.goto(`${BASE}/contact`, { waitUntil: "load" });
    const selects = await page.$$eval(".letter-note select", (s) => s.length);
    check(run, "choices are plain selects in the sentence", selects === 3);
    await page.type("input[name=name]", "No Script");
    await page.select("select[name=projectTypes]", "branding");
    await page.type("input[name=about]", "A new identity for our bakery chain, plus packaging.");
    await page.select("select[name=budget]", "inr-3-8l");
    await page.select("select[name=timeline]", "flexible");
    await page.type("input[name=email]", "noscript@example.test");
    await page.click("input[name=consent]");
    await Promise.all([
      page.waitForNavigation({ waitUntil: "load" }).catch(() => {}),
      page.click("button[type=submit]"),
    ]);
    await sleep(1500);
    const ok = await page.evaluate(() => document.body.innerText.includes("your note is with us"));
    check(
      run,
      "brief submits and confirms without JavaScript",
      ok && received.some((r) => r.path === "/crm"),
      `${received.length} requests`,
    );
    await shot(page, "5-no-js-success");
    await ctx.close();
  }

  /* ---------------------------------------------------------- mobile */
  {
    const run = "mobile";
    const { page, ctx, errors } = await newPage({ width: 390, height: 844, mobile: true });
    await page.goto(`${BASE}/contact`, { waitUntil: "networkidle0" });
    await page.evaluate(() =>
      document
        .querySelector("form[aria-label='Project brief']")
        .scrollIntoView({ block: "center" }),
    );
    await sleep(800);
    await shot(page, "6-mobile-note");
    await sendNote(page);
    await sleep(500);
    await shot(page, "7-mobile-error");
    check(
      run,
      "mobile: the note shows inline errors",
      await page.evaluate(() => document.body.innerText.includes("Please tell us your name")),
    );
    check(run, "no console or page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
    await ctx.close();
  }

  /* ---------------------------------------------------------- production, nothing configured */
  {
    const run = "unconfigured-production";
    const { page, ctx } = await newPage();
    await page.goto(`http://localhost:3101/work`, { waitUntil: "networkidle0" });
    await page.goto(`http://localhost:3101/`, { waitUntil: "networkidle0" });
    const form = "#summit form";
    await page.$eval(
      `${form} input[name=startedAt]`,
      (el) => (el.value = String(Date.now() - 10000)),
    );
    await page.type(`${form} input[name=name]`, "Lost Lead");
    await page.type(`${form} input[name=email]`, "lost@example.test");
    await page.type(`${form} input[name=what]`, "Anything");
    await page.click(`${form} input[name=consent]`);
    await page.click(`${form} button[type=submit]`);
    await sleep(2000);
    const refused = await page.evaluate(() =>
      document.body.innerText.includes("didn’t go through"),
    );
    check(run, "refuses instead of silently losing the lead", refused);
    await ctx.close();
  }
} finally {
  await browser.close();
  wired.child.kill();
  bare.child.kill();
  mock.close();
}

await writeFile(path.join(OUT, "report.json"), JSON.stringify(results, null, 2));
const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} checks passed. Screenshots: ${OUT}`);
process.exit(failed ? 1 : 0);
