// Run with both local dev servers, playwright-core and its matching Chromium:
// node --test tests/browser/consultation-reopen.test.mjs
// For isolated servers: node tests/browser/consultation-reopen.test.mjs <fa-port> <en-port>
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { after, before, test } from "node:test";

const { chromium } = createRequire(import.meta.url)("playwright-core");
let browser;
before(async () => {
  browser = await chromium.launch();
});
after(async () => browser?.close());

const web = {
  questionID: "q_web",
  situationID: "q_situation",
  title: "Website type",
  question: "Which type?",
  choices: [{ id: "shop", label: "Shop" }],
  situations: [],
};
const copy = {
  title: "Choose services",
  question: "Which services?",
  services: [{ id: "web", label: "Web" }],
  flows: { web },
  close: "Close",
  next: "Next",
  back: "Back",
  contact: "Contact details",
  tagline: "Test project",
  name: "Name",
  phone: "Phone",
  email: "Email",
  submit: "Send",
  registered: "Submitted",
};

async function openForm(t, locale, respond, reducedMotion = "reduce") {
  const [faPort = "3100", enPort = "3101"] = process.argv.slice(2);
  const origin =
    "http://localhost:" + Number(locale === "fa" ? faPort : enPort);
  const page = await browser.newPage({
    reducedMotion,
    viewport:
      locale === "fa"
        ? { width: 390, height: 844 }
        : { width: 1440, height: 900 },
  });
  t.after(() => page.close());
  const requests = [];
  const errors = [];
  page.setDefaultTimeout(30000);
  page.on("pageerror", (e) => errors.push(e.message));
  t.after(() => assert.deepEqual(errors, []));
  await page.route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== origin) return route.abort();
    if (!url.pathname.startsWith("/api/consultation/")) return route.continue();
    const action = url.pathname.split("/").at(-1);
    requests.push({ action, body: request.postDataJSON() });
    const reply = await respond(action, requests.length);
    if (reply.error) return route.fulfill({ status: 503, json: reply });
    await route.fulfill({
      json: {
        token: "test-draft",
        copy,
        limits: { services: 1, name: 120, phone_min: 7, phone_max: 15 },
        request: {
          id: "draft",
          platform: "website",
          form_locale: locale,
          origin,
          form_state: "active",
          revision: 1,
          form_step: 0,
          answers: {},
          contact_name: "",
          contact_phone: "",
          contact_email: "",
          ...reply,
        },
      },
    });
  });
  await page.goto(origin + "/?consultation=1", {
    waitUntil: "domcontentloaded",
    timeout: 60000,
  });
  const dialog = page.locator("dialog#consultation");
  await dialog.waitFor();
  async function reopen() {
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    await page.locator('.main-actions a[href="#consultation"]').click();
    await dialog.waitFor();
  }
  return { dialog, requests, reopen };
}

async function startWrite(dialog, button, action) {
  const sent = dialog.page().waitForRequest(`**/api/consultation/${action}?*`);
  await Promise.all([sent, dialog.locator(button).click()]);
}

for (const locale of ["en", "fa"]) {
  for (const fails of [false, true]) {
    test(`${locale}: reopen during ${fails ? "failed" : "successful"} step save`, async (t) => {
      const save = Promise.withResolvers();
      const { dialog, requests, reopen } = await openForm(
        t,
        locale,
        (action) => {
          if (action === "step") return save.promise;
          return action === "session"
            ? { revision: 3, contact_name: "Current draft", form_step: 3 }
            : {};
        },
      );
      await dialog.getByRole("checkbox", { name: "Web", exact: true }).check();
      await startWrite(dialog, ".request-next", "step");
      await reopen();
      await reopen();
      assert.equal(requests.length, 2);
      save.resolve(
        fails
          ? { error: "consultation_unavailable" }
          : { form_step: 1, revision: 2 },
      );
      await dialog.locator("#request-name").waitFor({ timeout: 8000 });
      assert.equal(
        await dialog.locator("#request-name").inputValue(),
        "Current draft",
      );
      assert.equal(await dialog.locator(".request-error").count(), 0);
      assert.deepEqual(
        requests.map((r) => r.action),
        ["sessions", "step", "session"],
      );
    });
  }
}

test("reopening during submit never submits twice or shows an old confirmation", async (t) => {
  const submit = Promise.withResolvers();
  const { dialog, requests, reopen } = await openForm(
    t,
    "en",
    (action, index) => {
      if (action === "submit") return submit.promise;
      if (action === "session") return { form_state: "submitted" };
      return index === 1
        ? { form_step: 3, contact_name: "Test", contact_phone: "123456789" }
        : { id: "new" };
    },
  );
  await startWrite(dialog, "form .request-submit", "submit");
  await reopen();
  submit.resolve({ form_state: "submitted" });
  await dialog.getByText("Web", { exact: true }).waitFor({ timeout: 8000 });
  assert.equal(await dialog.locator(".request-confirmation").count(), 0);
  assert.deepEqual(
    requests.map((r) => r.action),
    ["sessions", "submit", "session", "sessions"],
  );
});

test("reopening during initial connection resumes the issued session once", async (t) => {
  const first = Promise.withResolvers();
  const { dialog, requests, reopen } = await openForm(t, "en", (action) => {
    if (action === "sessions") return first.promise;
    return { form_step: 1, answers: { q_services: { option_ids: ["web"] } } };
  });
  await dialog.getByText("Choose your services", { exact: true }).waitFor();
  await reopen();
  first.resolve({});
  await dialog.getByText("Website type", { exact: true }).waitFor();
  assert.deepEqual(
    requests.map((r) => r.action),
    ["sessions", "session"],
  );
});

test("an ordinary save retry preserves the operation ID and advances once", async (t) => {
  const { dialog, requests } = await openForm(
    t,
    "en",
    (action, index) => {
      if (action === "sessions") return {};
      if (index === 2) return { error: "consultation_unavailable" };
      return {
        form_step: 1,
        revision: 2,
        answers: { q_services: { option_ids: ["web"] } },
      };
    },
    "no-preference",
  );
  await dialog.getByRole("checkbox", { name: "Web", exact: true }).check();
  const next = dialog.locator(".request-next");
  await next.click();
  await dialog.locator(".request-error").waitFor();
  await next.click();
  await dialog.getByText("Website type", { exact: true }).waitFor();
  assert.equal(requests.length, 3);
  assert.ok(requests[1].body.operation_id);
  assert.deepEqual(requests[1].body, requests[2].body);
});

test("reopening during Start over restores only the replacement session", async (t) => {
  const cancel = Promise.withResolvers();
  const { dialog, requests, reopen } = await openForm(
    t,
    "en",
    (action, index) => {
      if (action === "cancel") return cancel.promise;
      if (action === "session") return { form_state: "cancelled" };
      return index === 1 ? { form_step: 1 } : { id: "replacement" };
    },
  );
  await startWrite(dialog, ".request-start-over", "cancel");
  await reopen();
  cancel.resolve({ form_state: "cancelled" });
  await dialog.getByRole("checkbox", { name: "Web", exact: true }).waitFor();
  assert.deepEqual(
    requests.map((r) => r.action),
    ["sessions", "cancel", "session", "sessions"],
  );
});

for (const locale of ["en", "fa"]) {
  test(`${locale}: Start over retries a failed replacement without cancelling twice`, async (t) => {
    const { dialog, requests } = await openForm(t, locale, (action, index) => {
      if (index === 1)
        return {
          form_step: 1,
          answers: { q_services: { option_ids: ["web"] } },
        };
      if (action === "cancel" || action === "session")
        return { form_state: "cancelled" };
      if (index === 4) return { error: "consultation_unavailable" };
      if (action === "step")
        return {
          id: "replacement",
          revision: 6,
          form_step: 1,
          answers: { q_services: { option_ids: ["web"] } },
        };
      return { id: "replacement", revision: 5 };
    });
    await dialog.locator(".request-start-over").click();
    const error = dialog.getByRole("alert");
    await error.waitFor();
    assert.equal(await dialog.getByRole("radio").count(), 0);
    assert.equal(await dialog.locator(".request-start-over").count(), 0);
    const service = dialog.locator('input[value="web"]');
    assert.equal(await service.isChecked(), false);
    await service.check();
    const next = dialog.locator(".request-next");
    assert.equal(await next.isDisabled(), true);
    await error
      .getByRole("button", {
        name: locale === "fa" ? "تلاش دوباره" : "Try again",
      })
      .click();
    const restored = dialog.getByRole("checkbox", { name: "Web", exact: true });
    await restored.waitFor();
    assert.equal(await restored.isChecked(), true);
    assert.equal(await error.count(), 0);
    await next.click();
    await dialog.getByRole("radio").waitFor();
    assert.deepEqual(
      requests.map((r) => r.action),
      [
        "sessions",
        "cancel",
        "session",
        "sessions",
        "session",
        "sessions",
        "step",
      ],
    );
    assert.equal(requests.at(-1).body.revision, 5);
  });
}

test("Start over keeps local edits when cancellation fails and resets after success", async (t) => {
  const { dialog, requests } = await openForm(t, "en", (action, index) => {
    if (index === 1) return { form_step: 3, contact_name: "Saved" };
    if (index === 2) return { error: "consultation_unavailable" };
    if (action === "sessions") return { id: "replacement" };
    return { form_state: "cancelled" };
  });
  const name = dialog.locator("#request-name");
  await name.fill("Unsaved edit");
  const restart = dialog.locator(".request-start-over");
  await restart.click();
  await dialog.getByRole("alert").waitFor();
  assert.equal(await name.inputValue(), "Unsaved edit");
  assert.equal(await name.isEditable(), true);
  await restart.click();
  await dialog.getByRole("checkbox", { name: "Web", exact: true }).waitFor();
  assert.equal(await name.count(), 0);
  assert.deepEqual(
    requests.map((r) => r.action),
    ["sessions", "cancel", "cancel", "session", "sessions"],
  );
  assert.deepEqual(requests[1].body, requests[2].body);
});

for (const action of ["cancel", "submit"]) {
  test(`reopening during failed ${action} restores the active draft without repeating the write`, async (t) => {
    const write = Promise.withResolvers();
    const { dialog, requests, reopen } = await openForm(t, "en", (name) => {
      if (name === action) return write.promise;
      return {
        form_step: 3,
        contact_name: name === "session" ? "Current draft" : "Test",
        contact_phone: "123456789",
      };
    });
    const button =
      action === "submit" ? "form .request-submit" : ".request-start-over";
    await startWrite(dialog, button, action);
    await reopen();
    write.resolve({ error: "consultation_unavailable" });
    const name = dialog.locator("#request-name");
    await name.waitFor();
    assert.equal(await name.inputValue(), "Current draft");
    assert.equal(await dialog.locator(".request-error").count(), 0);
    assert.deepEqual(
      requests.map((r) => r.action),
      ["sessions", action, "session"],
    );
  });
}

for (const sameDraft of [true, false]) {
  test(`retry after reopen ${sameDraft ? "keeps the operation ID for the same draft" : "changes the operation ID for a different draft"}`, async (t) => {
    const save = Promise.withResolvers();
    const { dialog, requests, reopen } = await openForm(
      t,
      "en",
      (action, index) => {
        if (action === "session" && !sameDraft) return { id: "replacement" };
        if (action !== "step") return {};
        if (index === 2) return save.promise;
        return {
          form_step: 1,
          revision: 2,
          answers: { q_services: { option_ids: ["web"] } },
        };
      },
    );
    const webOption = dialog.getByRole("checkbox", {
      name: "Web",
      exact: true,
    });
    await webOption.check();
    await startWrite(dialog, ".request-next", "step");
    await reopen();
    save.resolve({ error: "consultation_unavailable" });
    await webOption.check();
    await dialog.locator(".request-next").click();
    await dialog.getByText("Website type", { exact: true }).waitFor();
    assert.deepEqual(
      requests.map((r) => r.action),
      ["sessions", "step", "session", "step"],
    );
    assert.ok(requests[1].body.operation_id);
    assert.ok(requests[3].body.operation_id);
    assert.equal(
      requests[1].body.operation_id === requests[3].body.operation_id,
      sameDraft,
    );
  });
}
