import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import {
  chromium,
  expect as playwrightExpect,
  type Page,
} from "@playwright/test";
import { withDatabase } from "@/features/cms/database";
import { localAdminConfig } from "@/features/cms/local-auth-config";

const config = localAdminConfig();
const email = process.env.CMS_OWNER_EMAIL;
const password = process.env.CMS_OWNER_PASSWORD;
if (
  !config ||
  new URL(config.database).pathname !== "/mnh_test" ||
  !email ||
  !password
) {
  throw new Error(
    "Use a loopback admin and a provisioned disposable mnh_test database",
  );
}

const loginUrl = config.origin + "/admin/login";
const dashboardUrl = config.origin + "/admin";
const expect = playwrightExpect.configure({ timeout: 15_000 });

async function signIn(page: Page, address = email!, secret = password!) {
  await page.goto(loginUrl, { waitUntil: "networkidle" });
  await page.getByLabel("Email").fill(address);
  await page.getByLabel("Password").fill(secret);
  await page.getByRole("button", { name: "Sign in" }).click();
}

async function main() {
  const browser = await chromium.launch({ channel: "chromium" });
  const publishedMode = process.env.CMS_PUBLISHED_CONTENT === "true";
  try {
    const first = await browser.newPage();
    const second = await browser.newPage({
      viewport: { width: 390, height: 844 },
      colorScheme: "light",
    });
    const denied = await first.goto(dashboardUrl + "/security");
    await expect(first).toHaveURL(loginUrl);
    assert.match(denied!.headers()["cache-control"], /no-store/);
    assert.match(denied!.headers()["x-robots-tag"], /noindex/);
    const captures = process.env.MNH_PHASE5_SCREENSHOTS;
    if (captures) {
      await mkdir(captures, { recursive: true });
      await first.emulateMedia({ colorScheme: "dark" });
      await first.screenshot({
        path: captures + "/login-dark.png",
        animations: "disabled",
      });
      await second.goto(loginUrl);
      await second.screenshot({
        path: captures + "/login-light-mobile.png",
        animations: "disabled",
      });
    }

    await signIn(first, "unknown@example.test");
    await expect(first.locator(".cms-login").getByRole("alert")).toContainText(
      "Sign-in failed",
    );
    await signIn(first, email, password + "wrong");
    await expect(first.locator(".cms-login").getByRole("alert")).toContainText(
      "Sign-in failed",
    );

    await signIn(first);
    await expect(first).toHaveURL(dashboardUrl);
    if (captures) {
      await first.screenshot({
        path: captures + "/dashboard-dark.png",
        animations: "disabled",
      });
    }
    await first.goto(dashboardUrl + "/projects?q=petbasket");
    await expect(first.getByRole("row")).toHaveCount(2);
    if (captures) {
      await first.screenshot({
        path: captures + "/projects-dark.png",
        animations: "disabled",
      });
    }
    await first.getByRole("link", { name: "PetBasket", exact: true }).click();
    await expect(
      first.getByRole("heading", { level: 1, name: "PetBasket" }),
    ).toBeVisible();
    if (captures) {
      await first.screenshot({
        path: captures + "/project-editor-dark.png",
        animations: "disabled",
      });
    }
    await first
      .getByLabel("Title", { exact: true })
      .fill("PetBasket local draft");
    await first
      .getByLabel("Private verification notes")
      .fill("Local private draft example");
    await first.getByRole("button", { name: "Save draft" }).click();
    await expect(first.getByRole("status")).toHaveText("Draft saved.");
    const publicResponse = await first.request.get(
      config!.origin + "/projects/petbasket",
    );
    assert.equal(publicResponse.status(), 200);
    assert.doesNotMatch(
      await publicResponse.text(),
      /PetBasket local draft|Local private draft example/,
    );
    await first.getByText("Revision history", { exact: true }).click();
    await first
      .getByLabel("Confirm restore revision to draft", { exact: true })
      .check();
    await first
      .getByRole("button", { name: "Restore revision to draft" })
      .click();
    await expect(
      first.getByRole("heading", { level: 1, name: "PetBasket", exact: true }),
    ).toBeVisible();
    await first.goto(dashboardUrl + "/profile");
    await first
      .locator("summary")
      .filter({ hasText: /^Profile/ })
      .click();
    const profile = first.getByRole("group", { name: "Profile", exact: true });
    if (captures) {
      await first.screenshot({
        path: captures + "/profile-editor-dark.png",
        animations: "disabled",
      });
    }
    await profile
      .getByLabel("Headline", { exact: true })
      .fill("Local profile draft");
    await first
      .locator("form", { has: profile })
      .getByRole("button", { name: "Save draft" })
      .click();
    await expect(first.getByRole("status")).toHaveText("Draft saved.");
    await first.goto(dashboardUrl + "/projects/new");
    for (const [label, value] of Object.entries({
      Slug: "local-draft-project",
      Title: "Local draft project",
      Role: "Developer",
      Status: "Prototype",
      Category: "Testing",
      Summary: "A local draft fixture.",
      Detail: "Temporary record for the isolated browser verification.",
    }))
      await first.getByLabel(label, { exact: true }).fill(value);
    await first
      .getByLabel("Group", { exact: true })
      .selectOption("independent");
    await first.getByRole("button", { name: "Save draft" }).click();
    await expect(first).toHaveURL(
      dashboardUrl + "/projects/local-draft-project?saved=1",
    );
    const privateProject = await first.request.get(
      config!.origin + "/projects/local-draft-project",
    );
    assert.equal(
      privateProject.status(),
      404,
      "new draft case study must return 404",
    );
    await first.getByRole("link", { name: "Preview saved content" }).click();
    await expect(
      first.getByRole("heading", { name: "Preview · Local draft project" }),
    ).toBeVisible();
    const unauthenticatedPreview = await second.request.get(first.url(), {
      maxRedirects: 0,
    });
    assert.equal(unauthenticatedPreview.status(), 307);
    if (captures)
      await first.screenshot({
        path: captures + "/project-preview-dark.png",
        animations: "disabled",
      });
    await first.getByRole("link", { name: "Back to editor" }).click();
    for (const label of [
      "Publish saved revision",
      "Unpublish",
      "Archive",
      "Restore to drafts",
    ]) {
      await first
        .getByLabel("Confirm " + label.toLowerCase(), { exact: true })
        .check();
      await first.getByRole("button", { name: label, exact: true }).click();
      await expect(first.getByRole("status")).toHaveText(
        "Publication status updated.",
      );
      const unpublish = first.getByRole("button", {
        name: "Unpublish",
        exact: true,
      });
      const restore = first.getByRole("button", {
        name: "Restore to drafts",
        exact: true,
      });
      if (label === "Publish saved revision")
        await expect(unpublish).toBeVisible();
      if (label === "Unpublish") await expect(unpublish).toBeHidden();
      if (label === "Archive") await expect(restore).toBeVisible();
      if (label === "Restore to drafts") await expect(restore).toBeHidden();
      if (publishedMode) {
        const published = await second.request.get(
          config!.origin + "/projects/local-draft-project",
        );
        assert.equal(
          published.status(),
          label === "Publish saved revision" ? 200 : 404,
          "Case study status after " + label,
        );
        if (published.ok())
          assert.match(await published.text(), /Local draft project/);
      }
    }
    await first.goto(dashboardUrl + "/resume");
    await first
      .getByLabel("Version name")
      .fill("Disposable verification résumé");
    await first.getByLabel("PDF file").setInputFiles({
      name: "sample.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4\n%%EOF\n"),
    });
    await first.getByRole("button", { name: "Upload private file" }).click();
    await expect(first.getByRole("status")).toHaveText(
      "Media library updated.",
    );
    const privateFile = await first
      .getByRole("link", { name: "Download to review PDF" })
      .getAttribute("href");
    assert(privateFile);
    const blocked = await second.request.get(config!.origin + privateFile);
    assert.equal(blocked.status(), 401);
    const granted = await first.request.get(config!.origin + privateFile);
    assert.equal(granted.status(), 200);
    assert.match(granted.headers()["content-disposition"], /^attachment/);
    await first
      .getByRole("checkbox", {
        name: "I reviewed this PDF and approve it for public access",
      })
      .check();
    await first
      .getByRole("button", { name: "Approve and select résumé" })
      .click();
    await expect(first.getByText("Approved and selected")).toBeVisible();
    if (publishedMode) {
      await second.goto(config!.origin + "/recruiter");
      const documentUrl = await second
        .getByRole("link", { name: "Download approved résumé (PDF)" })
        .getAttribute("href");
      assert(documentUrl);
      assert.equal(
        (await second.request.get(config!.origin + documentUrl)).status(),
        200,
      );
      await first
        .getByLabel("Version name")
        .fill("Replacement verification résumé");
      await first.getByLabel("PDF file").setInputFiles({
        name: "replacement.pdf",
        mimeType: "application/pdf",
        buffer: Buffer.from("%PDF-1.7\n%%EOF\n"),
      });
      await first.getByRole("button", { name: "Upload private file" }).click();
      const replacement = first.getByRole("article").filter({
        has: first.getByRole("heading", {
          name: "Replacement verification résumé",
        }),
      });
      await expect(replacement).toBeVisible();
      await replacement
        .getByRole("checkbox", {
          name: "I reviewed this PDF and approve it for public access",
        })
        .check();
      await replacement
        .getByRole("button", { name: "Approve and select résumé" })
        .click();
      await expect(
        replacement.getByText("Approved and selected"),
      ).toBeVisible();
      assert.equal(
        (await second.request.get(config!.origin + documentUrl)).status(),
        404,
      );
      await second.reload();
      const replacementUrl = await second
        .getByRole("link", { name: "Download approved résumé (PDF)" })
        .getAttribute("href");
      assert(replacementUrl && replacementUrl !== documentUrl);
      assert.equal(
        (await second.request.get(config!.origin + replacementUrl)).status(),
        200,
      );
      await first
        .getByRole("checkbox", {
          name: "Confirm removal from public selection",
        })
        .check();
      await first.getByRole("button", { name: "Unpublish résumé" }).click();
      await expect(replacement.getByText("Previously approved")).toBeVisible();
      assert.equal(
        (await second.request.get(config!.origin + replacementUrl)).status(),
        404,
        "revoked résumé must return 404",
      );
    }
    if (captures) {
      await first.screenshot({
        path: captures + "/resume-dark.png",
        animations: "disabled",
      });
      await first.goto(dashboardUrl + "/media");
      await first.screenshot({
        path: captures + "/media-dark.png",
        animations: "disabled",
      });
    }
    const [session] = (await first.context().cookies()).filter(
      (cookie) => cookie.name === "mnh-admin-session",
    );
    assert(session?.httpOnly);
    assert.equal(session.sameSite, "Strict");
    assert.equal(session.path, "/admin");
    assert.equal(session.secure, config!.secure);

    await signIn(second);
    await expect(second).toHaveURL(dashboardUrl);
    if (captures) {
      await second.screenshot({
        path: captures + "/dashboard-light-mobile.png",
        animations: "disabled",
      });
      await first.goto(dashboardUrl + "/settings");
      await first.screenshot({
        path: captures + "/settings-dark.png",
        animations: "disabled",
      });
    }
    await first.getByRole("button", { name: "Sign out" }).click();
    await expect(first).toHaveURL(loginUrl);
    await first.context().addCookies([session]);
    await first.goto(dashboardUrl);
    await expect(first).toHaveURL(loginUrl);

    await withDatabase(config!.database, (db) =>
      db.session.updateMany({
        data: { expiresAt: new Date(Date.now() - 1000) },
      }),
    );
    await second.goto(dashboardUrl);
    await expect(second).toHaveURL(loginUrl);

    await signIn(first);
    await expect(first).toHaveURL(dashboardUrl);
    await signIn(second);
    await expect(second).toHaveURL(dashboardUrl);
    await first.goto(dashboardUrl + "/security");
    await first.getByRole("button", { name: "Revoke all sessions" }).click();
    await expect(first).toHaveURL(loginUrl);
    await second.goto(dashboardUrl);
    await expect(second).toHaveURL(loginUrl);

    await signIn(first, "unknown@example.test");
    await expect(first.locator(".cms-login").getByRole("alert")).toContainText(
      "Sign-in failed",
    );
    await signIn(first, "unknown@example.test");
    await expect(first.locator(".cms-login").getByRole("alert")).toContainText(
      "Sign-in failed",
    );
    await signIn(first);
    await expect(first.locator(".cms-login").getByRole("alert")).toContainText(
      "Sign-in failed",
    );

    await withDatabase(config!.database, async (db) => {
      const events = await db.auditLog.groupBy({
        by: ["action"],
        _count: true,
      });
      const counts = Object.fromEntries(
        events.map((event) => [event.action, event._count]),
      );
      assert.equal(counts["login.success"], 4);
      assert.equal(counts["login.failure"], 4);
      assert.equal(counts.logout, 1);
      assert.equal(counts["session.revoke_all"], 1);
      assert.equal(counts["draft.save"], 2);
      assert.equal(counts["project.create"], 1);
      assert.equal(counts["content.publish"], 1);
      assert.equal(counts["content.unpublish"], 1);
      assert.equal(counts["content.archive"], 1);
      assert.equal(counts["content.restore"], 1);
      assert.equal(counts["content.restore_revision"], 1);
      assert.equal(counts["media.upload"], publishedMode ? 2 : 1);
      assert.equal(counts["resume.publish"], publishedMode ? 2 : 1);
      assert.equal(
        await db.resumeVersion.count({
          where: { active: true, approvedAt: { not: null } },
        }),
        publishedMode ? 0 : 1,
      );
      assert.equal(await db.session.count(), 0);
      const limiter = await db.loginThrottle.findUniqueOrThrow({
        where: { key: "local-owner" },
      });
      assert.equal(limiter.count, 9);
    });
  } finally {
    await browser.close();
  }
  console.log(
    "Local owner authentication, expiry, revocation, rate limiting and audit checks passed.",
  );
}

main().catch((error: unknown) => {
  console.error(
    error instanceof Error
      ? error.message
      : "Local authentication verification failed",
  );
  process.exitCode = 1;
});
