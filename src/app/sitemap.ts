import type { MetadataRoute } from "next";

/** Single-page site: the home page is the only URL. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://mpartogi.me/",
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
