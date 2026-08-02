import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

describe("search engine metadata", () => {
  it("publishes the production URL in the sitemap", () => {
    expect(sitemap()).toEqual([
      {
        url: "https://www.csvtoqbo.app",
        changeFrequency: "weekly",
        priority: 1,
      },
    ]);
  });

  it("points crawlers to the production sitemap", () => {
    expect(robots()).toEqual({
      rules: {
        userAgent: "*",
        allow: "/",
      },
      sitemap: "https://www.csvtoqbo.app/sitemap.xml",
    });
  });
});
