import { request } from "node:http";
import { once } from "node:events";
import type { AddressInfo } from "node:net";
import { expect, it, vi } from "vitest";
import { createOwnerVerifier } from "../../scripts/verify-staging-google-owner";

it("keeps the fresh page reloadable and consumes only a matching OAuth callback once", async () => {
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  const open = vi.fn<(url: string) => void>();
  const authorize = vi.fn(async () => ({
    url: new URL("https://example.test/authorize"),
    transaction: JSON.stringify({ state: "fixture-state" }),
  }));
  let completeVerification!: () => void;
  const verify = vi.fn(async () => {
    await new Promise<void>((resolve) => {
      completeVerification = resolve;
    });
    return { subject: "123", email: "owner@example.test" };
  });
  const save = vi.fn(async () => {});
  const { server, openFreshLink } = createOwnerVerifier({
    open,
    authorize,
    verify,
    save,
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address() as AddressInfo;
  const origin = "http://127.0.0.1:43179";

  function send(path: string, method = "GET", headers = {}) {
    return new Promise<number>((resolve, reject) => {
      const req = request(
        {
          host: "127.0.0.1",
          port,
          path,
          method,
          headers: { Host: "127.0.0.1:43179", ...headers },
        },
        (res) => {
          res.resume();
          res.on("end", () => resolve(res.statusCode ?? 0));
        },
      );
      req.on("error", reject);
      req.end(method === "POST" ? "email=owner%40example.test" : undefined);
    });
  }

  try {
    openFreshLink();
    const stale = new URL(open.mock.lastCall![0]).pathname;
    openFreshLink();
    const current = new URL(open.mock.lastCall![0]).pathname;
    expect(await send(stale)).toBe(410);
    expect(await send(current, "HEAD")).toBe(200);
    expect(await send(current, "GET", { Purpose: "prefetch" })).toBe(200);
    expect(await send(current + "/")).toBe(200);
    expect(await send(current)).toBe(200);
    expect(authorize).not.toHaveBeenCalled();

    expect(
      await send(current, "POST", { Origin: "https://example.test" }),
    ).toBe(403);
    expect(await send(current, "POST", { Origin: origin })).toBe(303);
    expect(await send(current + "/continue")).toBe(200);
    expect(await send(current)).toBe(200);
    expect(await send(current, "POST", { Origin: origin })).toBe(409);
    expect(
      await send(current + "/reset", "POST", {
        Origin: "https://example.test",
      }),
    ).toBe(403);
    expect(authorize).toHaveBeenCalledTimes(1);

    expect(await send("/oauth/google/callback?state=stale")).toBe(410);
    const callback = send("/oauth/google/callback?state=fixture-state");
    await vi.waitFor(() => expect(verify).toHaveBeenCalledTimes(1));
    expect(await send("/oauth/google/callback?state=fixture-state")).toBe(410);
    completeVerification();
    expect(await callback).toBe(200);
    expect(save).toHaveBeenCalledTimes(1);
  } finally {
    completeVerification?.();
    server.close();
    log.mockRestore();
  }
});
