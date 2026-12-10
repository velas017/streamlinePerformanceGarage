import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { serviceAreas } from "@/content/service-areas";
import { services } from "@/content/services";
import { visibility } from "@/content/visibility";
import { siteConfig } from "@/lib/site-config";

describe("sitemap + robots", () => {
  const entries = sitemap();
  const urls = entries.map((entry) => entry.url);

  it("lists every location exactly once, and service pages only while published", () => {
    expect(new Set(urls).size).toBe(urls.length);
    for (const service of services) {
      expect(urls.includes(`${siteConfig.url}/services/${service.slug}`)).toBe(
        visibility.servicePages,
      );
    }
    for (const location of siteConfig.locations) {
      expect(urls).toContain(`${siteConfig.url}/locations/${location.id}`);
    }
    for (const area of serviceAreas) {
      expect(urls).toContain(`${siteConfig.url}/service-areas/${area.slug}`);
    }
  });

  it("uses absolute URLs without trailing slashes", () => {
    for (const url of urls) {
      expect(url.startsWith("http")).toBe(true);
      expect(url === siteConfig.url || !url.endsWith("/")).toBe(true);
    }
  });

  it("gives no dates: the deploy date would mark every page as changed", () => {
    for (const entry of entries) {
      expect(entry.lastModified).toBeUndefined();
    }
  });

  it("never lists the private admin area", () => {
    expect(urls.filter((url) => url.includes("/admin"))).toEqual([]);
  });

  it("robots points at the sitemap", () => {
    expect(robots().sitemap).toBe(`${siteConfig.url}/sitemap.xml`);
  });
});
