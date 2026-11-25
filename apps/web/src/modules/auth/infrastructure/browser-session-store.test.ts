import { beforeEach, describe, expect, it } from "vitest";
import { createBrowserSessionStore } from "./browser-session-store";

const tokens = { accessToken: "a1", refreshToken: "r1", expiresAt: new Date("2030-01-01T00:00:00Z") };
const storages = () => ({ local: window.localStorage, session: window.sessionStorage });

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

describe("browser session store", () => {
  it("keeps the refresh token in localStorage when remembered", () => {
    createBrowserSessionStore(storages()).sessionStore.start(tokens, { remember: true });
    expect(localStorage.getItem("hr-session")).toContain("r1");
    expect(sessionStorage.getItem("hr-session")).toBeNull();
  });

  it("keeps it in sessionStorage when not remembered", () => {
    createBrowserSessionStore(storages()).sessionStore.start(tokens, { remember: false });
    expect(sessionStorage.getItem("hr-session")).toContain("r1");
    expect(localStorage.getItem("hr-session")).toBeNull();
  });

  it("never persists the access token", () => {
    createBrowserSessionStore(storages()).sessionStore.start(tokens, { remember: true });
    expect(localStorage.getItem("hr-session")).not.toContain("a1");
  });

  it("restores after a reload with an expired access token, so the SDK refreshes first", () => {
    createBrowserSessionStore(storages()).sessionStore.start(tokens, { remember: true });
    const reloaded = createBrowserSessionStore(storages());
    expect(reloaded.sessionStore.isActive()).toBe(true);
    expect(reloaded.tokenStore.get()).toMatchObject({ access_token: "", refresh_token: "r1" });
    expect(Date.parse(reloaded.tokenStore.get()?.expires_at ?? "")).toBe(0);
  });

  it("saves rotated tokens in the same place as before", () => {
    const store = createBrowserSessionStore(storages());
    store.sessionStore.start(tokens, { remember: false });
    store.tokenStore.set({ access_token: "a2", refresh_token: "r2", expires_at: "2030-01-01T00:00:00Z" });
    expect(sessionStorage.getItem("hr-session")).toContain("r2");
    expect(localStorage.getItem("hr-session")).toBeNull();
  });

  it("forgets everything on sign out", () => {
    const store = createBrowserSessionStore(storages());
    store.sessionStore.start(tokens, { remember: true });
    store.sessionStore.end();
    expect(store.sessionStore.isActive()).toBe(false);
    expect(localStorage.getItem("hr-session")).toBeNull();
  });

  it("works without storage at all", () => {
    const store = createBrowserSessionStore({ local: null, session: null });
    store.sessionStore.start(tokens, { remember: true });
    expect(store.sessionStore.isActive()).toBe(true);
  });

  it("treats a corrupt entry as signed out", () => {
    localStorage.setItem("hr-session", "{not json");
    expect(createBrowserSessionStore(storages()).sessionStore.isActive()).toBe(false);
  });
});
