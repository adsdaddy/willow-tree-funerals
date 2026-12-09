import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { forwardToEngine } from "./leadEngine";

const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

function setEnv(url: string | undefined, site: string | undefined, token: string | undefined) {
  process.env.LEAD_ENGINE_URL = url;
  process.env.LEAD_ENGINE_SITE = site;
  process.env.LEAD_ENGINE_SITE_TOKEN = token;
}

function clearEnv() {
  delete process.env.LEAD_ENGINE_URL;
  delete process.env.LEAD_ENGINE_SITE;
  delete process.env.LEAD_ENGINE_SITE_TOKEN;
}

describe("forwardToEngine", () => {
  beforeEach(() => {
    mockFetch.mockReset();
    clearEnv();
  });

  afterEach(() => {
    clearEnv();
  });

  it("returns false when env vars are missing, fetch not called", async () => {
    clearEnv();
    const result = await forwardToEngine({
      name: "Test",
      phone: "123456",
      topic: "Test",
      message: "Hello",
      pageUrl: "https://example.com",
    });
    expect(result).toBe(false);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("returns false when LEAD_ENGINE_URL is empty", async () => {
    setEnv("", "site", "token");
    const result = await forwardToEngine({
      name: "Test",
      phone: "123456",
      topic: "Test",
      message: "Hello",
      pageUrl: "https://example.com",
    });
    expect(result).toBe(false);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("returns false when LEAD_ENGINE_SITE is missing", async () => {
    setEnv("https://engine.example.com", "", "token");
    const result = await forwardToEngine({
      name: "Test",
      phone: "123456",
      topic: "Test",
      message: "Hello",
      pageUrl: "https://example.com",
    });
    expect(result).toBe(false);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("returns false when LEAD_ENGINE_SITE_TOKEN is missing", async () => {
    setEnv("https://engine.example.com", "site", "");
    const result = await forwardToEngine({
      name: "Test",
      phone: "123456",
      topic: "Test",
      message: "Hello",
      pageUrl: "https://example.com",
    });
    expect(result).toBe(false);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("returns true when engine answers 200 with ok: true", async () => {
    setEnv("https://willowtree.my.adsdaddy.ai/", "test-site", "test-token");
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true, id: 1 }),
    });

    const result = await forwardToEngine({
      name: "John Smith",
      phone: "0400123456",
      email: "john@example.com",
      topic: "Funeral enquiry",
      message: "Test message",
      pageUrl: "https://willowtreefunerals.com.au/contact",
    });

    expect(result).toBe(true);
    expect(mockFetch).toHaveBeenCalledTimes(1);
    const call = mockFetch.mock.calls[0];
    expect(call[0]).toBe("https://willowtree.my.adsdaddy.ai/api/site/le/v1/contact");
    expect(call[1]).toMatchObject({
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-lead-engine-site": "test-site",
        "x-lead-engine-token": "test-token",
      },
    });
    const body = JSON.parse(call[1].body as string);
    expect(body).toMatchObject({
      name: "John Smith",
      phone: "0400123456",
      email: "john@example.com",
      topic: "Funeral enquiry",
      message: "Test message",
      consent: true,
      page_url: "https://willowtreefunerals.com.au/contact",
    });
  });

  it("omits email key when email is empty string", async () => {
    setEnv("https://willowtree.my.adsdaddy.ai", "test-site", "test-token");
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true }),
    });

    await forwardToEngine({
      name: "John Smith",
      phone: "0400123456",
      email: "",
      topic: "Funeral enquiry",
      message: "Test message",
      pageUrl: "https://willowtreefunerals.com.au/contact",
    });

    const body = JSON.parse(mockFetch.mock.calls[0][1].body as string);
    expect(body).not.toHaveProperty("email");
  });

  it("omits email key when email is undefined", async () => {
    setEnv("https://willowtree.my.adsdaddy.ai", "test-site", "test-token");
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true }),
    });

    await forwardToEngine({
      name: "John Smith",
      phone: "0400123456",
      topic: "Funeral enquiry",
      message: "Test message",
      pageUrl: "https://willowtreefunerals.com.au/contact",
    });

    const body = JSON.parse(mockFetch.mock.calls[0][1].body as string);
    expect(body).not.toHaveProperty("email");
  });

  it("cuts message to 2000 chars", async () => {
    setEnv("https://willowtree.my.adsdaddy.ai", "test-site", "test-token");
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true }),
    });

    const longMessage = "x".repeat(2500);
    await forwardToEngine({
      name: "John Smith",
      phone: "0400123456",
      topic: "Funeral enquiry",
      message: longMessage,
      pageUrl: "https://willowtreefunerals.com.au/contact",
    });

    const body = JSON.parse(mockFetch.mock.calls[0][1].body as string);
    expect(body.message.length).toBe(2000);
  });

  it("returns false when engine answers 500", async () => {
    setEnv("https://willowtree.my.adsdaddy.ai", "test-site", "test-token");
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({ ok: false }),
    });

    const result = await forwardToEngine({
      name: "John Smith",
      phone: "0400123456",
      topic: "Funeral enquiry",
      message: "Test message",
      pageUrl: "https://willowtreefunerals.com.au/contact",
    });

    expect(result).toBe(false);
  });

  it("returns false when engine answers 200 but ok is not true", async () => {
    setEnv("https://willowtree.my.adsdaddy.ai", "test-site", "test-token");
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ ok: false, error: "something" }),
    });

    const result = await forwardToEngine({
      name: "John Smith",
      phone: "0400123456",
      topic: "Funeral enquiry",
      message: "Test message",
      pageUrl: "https://willowtreefunerals.com.au/contact",
    });

    expect(result).toBe(false);
  });

  it("returns false when fetch throws", async () => {
    setEnv("https://willowtree.my.adsdaddy.ai", "test-site", "test-token");
    mockFetch.mockRejectedValue(new Error("Network error"));

    const result = await forwardToEngine({
      name: "John Smith",
      phone: "0400123456",
      topic: "Funeral enquiry",
      message: "Test message",
      pageUrl: "https://willowtreefunerals.com.au/contact",
    });

    expect(result).toBe(false);
  });

  it("strips trailing slashes from LEAD_ENGINE_URL", async () => {
    setEnv("https://willowtree.my.adsdaddy.ai///", "test-site", "test-token");
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true }),
    });

    await forwardToEngine({
      name: "John Smith",
      phone: "0400123456",
      topic: "Funeral enquiry",
      message: "Test message",
      pageUrl: "https://willowtreefunerals.com.au/contact",
    });

    expect(mockFetch.mock.calls[0][0]).toBe("https://willowtree.my.adsdaddy.ai/api/site/le/v1/contact");
  });

  it("sends the lead source, cut to the engine's limits", async () => {
    setEnv("https://willowtree.my.adsdaddy.ai", "test-site", "test-token");
    mockFetch.mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
    const landing = `https://willowtreefunerals.com.au/services/burial?gclid=${"x".repeat(600)}`;
    await forwardToEngine({
      name: "John Smith", phone: "0400123456", topic: "Funeral enquiry", message: "Hi",
      pageUrl: "https://willowtreefunerals.com.au/contact",
      visit: { landing, referrer: "https://www.google.com/", at: 0 },
    });
    const body = JSON.parse(mockFetch.mock.calls[0][1].body as string);
    expect(body).toMatchObject({ utm_source: "google", utm_medium: "cpc", referrer: "https://www.google.com/" });
    expect(body.page_url).toBe(landing.slice(0, 512));
  });
});
