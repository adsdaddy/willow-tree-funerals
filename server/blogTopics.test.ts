import { describe, it, expect } from "vitest";
import { topicForPost, BLOG_TOPICS, BLOG_SEO_OVERRIDES } from "../shared/blogTopics";

describe("blogTopics", () => {
  it("topicForPost catholic-rosary-service-funeral-guide has key catholic", () => {
    const topic = topicForPost("catholic-rosary-service-funeral-guide", "");
    expect(topic.key).toBe("catholic");
  });

  it("topicForPost direct-cremation-vs-full-funeral-cost-2026-guide has key cost (cost wins over cremation)", () => {
    const topic = topicForPost("direct-cremation-vs-full-funeral-cost-2026-guide", "");
    expect(topic.key).toBe("cost");
  });

  it("topicForPost greek-orthodox-40-day-memorial has key cultural", () => {
    const topic = topicForPost("greek-orthodox-40-day-memorial", "");
    expect(topic.key).toBe("cultural");
  });

  it("topicForPost some-unrelated-post has key general", () => {
    const topic = topicForPost("some-unrelated-post", null);
    expect(topic.key).toBe("general");
  });

  it("every topic's pageHref starts with /", () => {
    for (const topic of Object.values(BLOG_TOPICS)) {
      expect(topic.pageHref.startsWith("/")).toBe(true);
    }
  });

  it("every topic's links[].href starts with /", () => {
    for (const topic of Object.values(BLOG_TOPICS)) {
      for (const link of topic.links) {
        expect(link.href.startsWith("/")).toBe(true);
      }
    }
  });

  it("BLOG_SEO_OVERRIDES has expected slugs", () => {
    expect(BLOG_SEO_OVERRIDES["funeral-price-list-whats-included-in-sydney"]).toBeDefined();
    expect(BLOG_SEO_OVERRIDES["direct-cremation-vs-full-funeral-cost-2026-guide"]).toBeDefined();
    expect(BLOG_SEO_OVERRIDES["burial-plot-prices-sydney"]).toBeDefined();
    expect(BLOG_SEO_OVERRIDES["affordable-funerals-sydney-guide"]).toBeDefined();
    expect(BLOG_SEO_OVERRIDES["full-funeral-service-cost-explained-for-families"]).toBeDefined();
  });
});