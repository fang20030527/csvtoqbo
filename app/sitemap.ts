import type { MetadataRoute } from "next";

const siteUrl = "https://csvtoqbo.trueman-fang.chatgpt.site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: siteUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
