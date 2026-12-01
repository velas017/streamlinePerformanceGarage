import type { Metadata } from "next";
import { describe, expect, it } from "vitest";
import { metadata as homeMetadata } from "@/app/(site)/page";
import { metadata as aboutMetadata } from "@/app/(site)/about/page";
import { metadata as contactMetadata } from "@/app/(site)/contact/page";
import { metadata as galleryMetadata } from "@/app/(site)/gallery/page";
import { metadata as privacyMetadata } from "@/app/(site)/privacy/page";
import { metadata as servicesMetadata } from "@/app/(site)/services/page";
import { locationContent } from "@/content/locations";
import { serviceAreas } from "@/content/service-areas";
import { services, serviceSlugs } from "@/content/services";

/** Enforces CLAUDE.md §7: unique titles ≤ 55 chars, descriptions 120–160 chars, a city in each. */
const seoEntries = [
  ...services.map((service) => ({ id: service.slug, ...service.seo })),
  ...Object.entries(locationContent).map(([id, content]) => ({ id, ...content.seo })),
  ...serviceAreas.map((area) => ({ id: `area:${area.slug}`, ...area.seo })),
];

/**
 * The six main pages write their metadata in the page file, so the entries
 * above never covered them: five descriptions had grown to 170-276 characters.
 * The title checked here is the full one a search result shows, brand included.
 */
const mainPages: readonly { id: string; metadata: Metadata }[] = [
  { id: "home", metadata: homeMetadata },
  { id: "services", metadata: servicesMetadata },
  { id: "gallery", metadata: galleryMetadata },
  { id: "about", metadata: aboutMetadata },
  { id: "contact", metadata: contactMetadata },
  { id: "privacy", metadata: privacyMetadata },
];

/** buildMetadata() writes the full title, brand included, to Open Graph. */
function fullTitle(metadata: Metadata): string {
  const title = metadata.openGraph?.title;
  return typeof title === "string" ? title : "";
}

describe("SEO rules for the main pages", () => {
  it.each(mainPages)(
    "$id has a title and description a search result shows in full",
    ({ metadata }) => {
      const title = fullTitle(metadata);
      const description = metadata.description ?? "";
      expect(title.length).toBeGreaterThan(0);
      expect(title.length).toBeLessThanOrEqual(60);
      expect(description.length).toBeGreaterThanOrEqual(120);
      expect(description.length).toBeLessThanOrEqual(160);
      expect(description).toMatch(/Concord|Charlotte/);
    },
  );

  it("titles and descriptions are unique", () => {
    const titles = mainPages.map(({ metadata }) => fullTitle(metadata));
    const descriptions = mainPages.map(({ metadata }) => metadata.description);
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });
});

describe("SEO content rules", () => {
  it.each(seoEntries)(
    "$id has a compliant title and description",
    ({ title, description }) => {
      expect(title.length).toBeLessThanOrEqual(55);
      expect(description.length).toBeGreaterThanOrEqual(120);
      expect(description.length).toBeLessThanOrEqual(160);
      expect(description).toMatch(/Concord|Charlotte/);
    },
  );

  it("titles are unique", () => {
    const titles = seoEntries.map((entry) => entry.title);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("every service slug has exactly one service and related slugs never self-reference", () => {
    expect(services.map((service) => service.slug).sort()).toEqual(
      [...serviceSlugs].sort(),
    );
    for (const service of services) {
      expect(service.related).not.toContain(service.slug);
      expect(service.faqs.length).toBeGreaterThan(0);
    }
  });
});
