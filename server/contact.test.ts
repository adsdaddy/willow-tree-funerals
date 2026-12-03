/**
 * Tests for contact.submit and preArrange.preArrange tRPC procedures
 */
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the notifyOwner helper so we don't make real HTTP calls in tests
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

// Mock sendFormEmail so we don't make real SMTP calls in tests
vi.mock("./email", () => ({
  sendFormEmail: vi.fn().mockResolvedValue(undefined),
}));

// Mock global fetch for lead engine tests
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

function createPublicContext(): { ctx: TrpcContext } {
  return {
    ctx: {
      user: null,
      req: {} as TrpcContext["req"],
      res: {} as TrpcContext["res"],
    },
  };
}

describe("contact.submit", () => {
  it("returns success when all required fields are provided", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.contact.submit({
      name: "John Smith",
      phone: "0400123456",
      email: "john@example.com",
      suburb: "Hurstville",
      enquiryType: "General Enquiry",
      message: "I would like to discuss funeral arrangements.",
    });

    expect(result.success).toBe(true);
  });

  it("returns success with only required fields (name + phone)", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.contact.submit({
      name: "Jane Doe",
      phone: "0411222333",
    });

    expect(result.success).toBe(true);
  });

  it("throws validation error when name is missing", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.contact.submit({
        name: "",
        phone: "0400123456",
      })
    ).rejects.toThrow();
  });

  it("throws validation error when phone is too short", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.contact.submit({
        name: "Test User",
        phone: "123",
      })
    ).rejects.toThrow();
  });
});

describe("preArrange.preArrange", () => {
  it("returns success with full pre-arrangement data", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.preArrange.preArrange({
      firstName: "Mary",
      lastName: "Johnson",
      dateOfBirth: "1945-06-15",
      phone: "0400999888",
      email: "mary@example.com",
      address: "10 Church Street, Hurstville NSW 2220",
      serviceType: "Catholic Funeral Mass",
      disposition: "Burial",
      venue: "Parish Church",
      religiousPreferences: "St Patrick's Parish, Hurstville",
      musicPreferences: "Ave Maria, Amazing Grace",
      readingPreferences: "John 14:1-6",
      specialRequests: "White lilies only",
      howDidYouHear: "Word of Mouth",
    });

    expect(result.success).toBe(true);
  });

  it("returns success with only required fields (firstName, lastName, phone)", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.preArrange.preArrange({
      firstName: "Peter",
      lastName: "Williams",
      phone: "0411555666",
    });

    expect(result.success).toBe(true);
  });

  it("throws validation error when firstName is missing", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.preArrange.preArrange({
        firstName: "",
        lastName: "Smith",
        phone: "0400123456",
      })
    ).rejects.toThrow();
  });

  it("throws validation error when phone is too short", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.preArrange.preArrange({
        firstName: "Tom",
        lastName: "Jones",
        phone: "12",
      })
    ).rejects.toThrow();
  });
});

describe("contact.submit with lead engine", () => {
  beforeEach(() => {
    mockFetch.mockReset();
    clearEnv();
    vi.clearAllMocks();
  });

  afterEach(() => {
    clearEnv();
  });

  it("does NOT call sendFormEmail when lead engine returns ok: true", async () => {
    setEnv("https://willowtree.my.adsdaddy.ai", "test-site", "test-token");
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true, id: 1 }),
    });

    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await caller.contact.submit({
      name: "John Smith",
      phone: "0400123456",
      email: "john@example.com",
      suburb: "Hurstville",
      enquiryType: "General Enquiry",
      message: "I would like to discuss funeral arrangements.",
    });

    const { sendFormEmail } = await import("./email");
    expect(sendFormEmail).not.toHaveBeenCalled();
  });

  it("calls sendFormEmail when lead engine returns 500", async () => {
    setEnv("https://willowtree.my.adsdaddy.ai", "test-site", "test-token");
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({ ok: false }),
    });

    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await caller.contact.submit({
      name: "John Smith",
      phone: "0400123456",
      email: "john@example.com",
      suburb: "Hurstville",
      enquiryType: "General Enquiry",
      message: "I would like to discuss funeral arrangements.",
    });

    const { sendFormEmail } = await import("./email");
    expect(sendFormEmail).toHaveBeenCalled();
  });
});
