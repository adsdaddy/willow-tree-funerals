import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import { cameFromLines, pickVisit, sourceOf, type Visit } from "../shared/attribution";

const visit = (landing: string, referrer = "", at = 0): Visit => ({ landing: `https://willowtreefunerals.com.au${landing}`, referrer, at });
const DAY = 86_400_000;

describe("lead source", () => {
  it("names the source", () => {
    expect(sourceOf(visit("/services/burial?gclid=abc&gad_campaignid=23939864768"))).toMatchObject({ source: "google", medium: "cpc", campaign: "23939864768" });
    expect(sourceOf(visit("/blog/x", "https://www.google.com.au/"))).toMatchObject({ source: "google", medium: "organic" });
    expect(sourceOf(visit("/", "https://chatgpt.com/"))).toMatchObject({ source: "chatgpt.com", medium: "referral" });
    expect(sourceOf(visit("/", "https://willowtreefunerals.com.au/pricing"))).toMatchObject({ medium: "none" });
    expect(sourceOf({ landing: "not a url", referrer: "also not" })).toMatchObject({ medium: "none" });
  });

  it("keeps the ad click for 30 days, then lets it go", () => {
    const ad = visit("/services/burial?gclid=abc", "", 0);
    expect(pickVisit(ad, visit("/", "https://www.google.com/", 2 * DAY))).toBe(ad);
    expect(pickVisit(ad, visit("/contact", "", 2 * DAY))).toBe(ad);
    const later = visit("/", "", 31 * DAY);
    expect(pickVisit(ad, later)).toBe(later);
    const direct = visit("/", "", 0);
    const search = visit("/blog/x", "https://www.bing.com/", DAY);
    expect(pickVisit(direct, search)).toBe(search);
  });

  it("writes one readable line, none without a visit", () => {
    expect(cameFromLines(visit("/services/burial?gclid=abc"))[0]).toBe("Came from: Google Ads (first page: /services/burial)");
    expect(cameFromLines(undefined)).toEqual([]);
  });
});

describe("contact form", () => {
  it("passes the source to the engine, and a broken source never blocks the enquiry", async () => {
    const send = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
    vi.stubGlobal("fetch", send);
    vi.stubEnv("LEAD_ENGINE_URL", "https://engine.test");
    vi.stubEnv("LEAD_ENGINE_SITE", "site");
    vi.stubEnv("LEAD_ENGINE_SITE_TOKEN", "token");
    const caller = appRouter.createCaller({} as never);
    const sent = () => JSON.parse(send.mock.calls.filter(c => String(c[0]).startsWith("https://engine.test")).at(-1)![1].body);

    await caller.contact.submit({ name: "A", phone: "0400000000", visit: visit("/services/burial?gclid=abc") });
    expect(sent()).toMatchObject({ utm_source: "google", utm_medium: "cpc" });
    expect(sent().message).toContain("Came from: Google Ads (first page: /services/burial)");

    await expect(caller.contact.submit({ name: "B", phone: "0400000000", visit: { nonsense: 1 } as never })).resolves.toMatchObject({ success: true });
    expect(sent().name).toBe("B");
    expect(sent()).not.toHaveProperty("utm_source");
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });
});
