import { HttpResponse, http } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { ApiError, createClient, type Token, type TokenStore } from "../src";

const BASE = "http://api.test";
const server = setupServer();

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const NOW = Date.parse("2026-11-25T12:00:00Z");
const inOneHour = new Date(NOW + 3_600_000).toISOString();

function memoryStore(initial: Token | null = null): TokenStore & { current: Token | null } {
  return {
    current: initial,
    get() {
      return this.current;
    },
    set(t) {
      this.current = t;
    },
    clear() {
      this.current = null;
    },
  };
}

const signedIn = (access = "access-1"): Token => ({
  access_token: access,
  refresh_token: "refresh-1",
  expires_at: inOneHour,
});

function setup(initial: Token | null = signedIn()) {
  const tokens = memoryStore(initial);
  const onSessionExpired = vi.fn();
  const client = createClient({ baseUrl: BASE, tokens, onSessionExpired, now: () => NOW });
  return { client, tokens, onSessionExpired };
}

const profile = { id: "u1", name: "Ada", email: "ada@example.com", created_at: "2026-11-25T10:00:00Z" };

describe("envelope", () => {
  it("unwraps data", async () => {
    server.use(http.get(`${BASE}/`, () => HttpResponse.json({ data: { status: "ok" } })));
    await expect(setup().client.health()).resolves.toEqual({ status: "ok" });
  });

  it("throws ApiError with code, message and details", async () => {
    server.use(
      http.post(`${BASE}/tiny/v1/auth/register`, () =>
        HttpResponse.json(
          {
            error: {
              code: "validation_failed",
              message: "invalid",
              details: { email: ["email is not valid"] },
            },
          },
          { status: 422 },
        ),
      ),
    );
    const error = await setup()
      .client.auth.register({ name: "Ada", email: "x", password: "y" })
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 422,
      code: "validation_failed",
      details: { email: ["email is not valid"] },
    });
  });

  it("sends JSON with a content type", async () => {
    let contentType: string | null = null;
    server.use(
      http.post(`${BASE}/tiny/v1/auth/login`, async ({ request }) => {
        contentType = request.headers.get("content-type");
        expect(await request.json()).toEqual({ email: "a@b.co", password: "pw" });
        return HttpResponse.json({ data: signedIn() });
      }),
    );
    await setup(null).client.auth.login({ email: "a@b.co", password: "pw" });
    expect(contentType).toBe("application/json");
  });

  it("returns undefined for 204 without reading a body", async () => {
    server.use(
      http.post(`${BASE}/tiny/v1/links/l1/deactivate`, () => new HttpResponse(null, { status: 204 })),
    );
    await expect(setup().client.links.deactivate("l1")).resolves.toBeUndefined();
  });

  it("turns a failed fetch into network_error", async () => {
    server.use(http.get(`${BASE}/`, () => HttpResponse.error()));
    await expect(setup().client.health()).rejects.toMatchObject({ status: 0, code: "network_error" });
  });

  it("maps a non-envelope error by status", async () => {
    server.use(http.get(`${BASE}/`, () => new HttpResponse("Bad gateway", { status: 503 })));
    await expect(setup().client.health()).rejects.toMatchObject({ code: "service_unavailable" });
  });
});

describe("auth and refresh", () => {
  const expired = () =>
    HttpResponse.json({ error: { code: "token_expired", message: "expired" } }, { status: 401 });

  it("sends the bearer token", async () => {
    server.use(
      http.get(`${BASE}/tiny/v1/auth/me`, ({ request }) => {
        expect(request.headers.get("authorization")).toBe("Bearer access-1");
        return HttpResponse.json({ data: profile });
      }),
    );
    await expect(setup().client.auth.me()).resolves.toEqual(profile);
  });

  it("refreshes on token_expired and replays the request once", async () => {
    server.use(
      http.get(`${BASE}/tiny/v1/auth/me`, ({ request }) =>
        request.headers.get("authorization") === "Bearer access-2"
          ? HttpResponse.json({ data: profile })
          : expired(),
      ),
      http.post(`${BASE}/tiny/v1/auth/rotate-refresh`, ({ request }) => {
        expect(request.headers.get("x-refresh")).toBe("refresh-1");
        return HttpResponse.json({ data: { ...signedIn("access-2"), refresh_token: "refresh-2" } });
      }),
    );
    const { client, tokens } = setup();
    await expect(client.auth.me()).resolves.toEqual(profile);
    expect(tokens.current?.refresh_token).toBe("refresh-2");
  });

  it("single-flight: two concurrent 401s trigger one refresh", async () => {
    let refreshes = 0;
    server.use(
      http.get(`${BASE}/tiny/v1/links`, ({ request }) =>
        request.headers.get("authorization") === "Bearer access-2"
          ? HttpResponse.json({ data: [] })
          : expired(),
      ),
      http.post(`${BASE}/tiny/v1/auth/rotate-refresh`, async () => {
        refreshes += 1;
        await new Promise((r) => setTimeout(r, 20));
        return HttpResponse.json({ data: signedIn("access-2") });
      }),
    );
    const { client } = setup();
    await Promise.all([client.links.list(), client.links.list()]);
    expect(refreshes).toBe(1);
  });

  it("refreshes before sending when the token expires within 30 s", async () => {
    let refreshed = false;
    server.use(
      http.post(`${BASE}/tiny/v1/auth/rotate-refresh`, () => {
        refreshed = true;
        return HttpResponse.json({ data: signedIn("access-2") });
      }),
      http.get(`${BASE}/tiny/v1/auth/me`, ({ request }) => {
        expect(request.headers.get("authorization")).toBe("Bearer access-2");
        return HttpResponse.json({ data: profile });
      }),
    );
    const { client } = setup({ ...signedIn(), expires_at: new Date(NOW + 10_000).toISOString() });
    await client.auth.me();
    expect(refreshed).toBe(true);
  });

  it("ends the session when the refresh is rejected", async () => {
    server.use(
      http.get(`${BASE}/tiny/v1/auth/me`, expired),
      http.post(`${BASE}/tiny/v1/auth/rotate-refresh`, () =>
        HttpResponse.json({ error: { code: "invalid_token", message: "bad" } }, { status: 401 }),
      ),
    );
    const { client, tokens, onSessionExpired } = setup();
    await expect(client.auth.me()).rejects.toMatchObject({ code: "invalid_token" });
    expect(tokens.current).toBeNull();
    expect(onSessionExpired).toHaveBeenCalledOnce();
  });

  it("keeps the session when the refresh fails because the network is down", async () => {
    server.use(
      http.get(`${BASE}/tiny/v1/auth/me`, expired),
      http.post(`${BASE}/tiny/v1/auth/rotate-refresh`, () => HttpResponse.error()),
    );
    const { client, tokens, onSessionExpired } = setup();
    await expect(client.auth.me()).rejects.toMatchObject({ code: "network_error" });
    expect(tokens.current).not.toBeNull();
    expect(onSessionExpired).not.toHaveBeenCalled();
  });

  it("ends the session on any other 401", async () => {
    server.use(
      http.get(`${BASE}/tiny/v1/auth/me`, () =>
        HttpResponse.json({ error: { code: "invalid_token", message: "bad" } }, { status: 401 }),
      ),
    );
    const { client, onSessionExpired } = setup();
    await expect(client.auth.me()).rejects.toMatchObject({ code: "invalid_token" });
    expect(onSessionExpired).toHaveBeenCalledOnce();
  });

  it("does not end a session for wrong credentials on login", async () => {
    server.use(
      http.post(`${BASE}/tiny/v1/auth/login`, () =>
        HttpResponse.json({ error: { code: "invalid_credentials", message: "nope" } }, { status: 401 }),
      ),
    );
    const { client, onSessionExpired } = setup(null);
    await expect(client.auth.login({ email: "a@b.co", password: "x" })).rejects.toMatchObject({
      code: "invalid_credentials",
    });
    expect(onSessionExpired).not.toHaveBeenCalled();
  });
});
