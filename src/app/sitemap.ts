import type { MetadataRoute } from "next";
import { serviceAreas } from "@/content/service-areas";
import { services } from "@/content/services";
import { visibility } from "@/content/visibility";
import { locationHref, serviceAreaHref, serviceHref, staticRoutes } from "@/lib/routes";
import { siteConfig } from "@/lib/site-config";
import { absoluteUrl } from "@/lib/utils";

/**
 * Generated from route data — never a hand-maintained URL list (CLAUDE.md §7).
 * No `lastModified`: the only date available is the deploy's, and search engines
 * stop trusting a date that changes on every deploy whether the page did or not.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...staticRoutes.map((path) => ({
      url: absoluteUrl(path),
      changeFrequency: "monthly" as const,
      priority: path === "/" ? 1 : 0.6,
    })),
    ...siteConfig.locations.map((location) => ({
      url: absoluteUrl(locationHref(location.id)),
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    ...serviceAreas.map((area) => ({
      url: absoluteUrl(serviceAreaHref(area.slug)),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    // Hidden service pages redirect to /services, so they stay out of the sitemap.
    ...(visibility.servicePages ? services : []).map((service) => ({
      url: absoluteUrl(serviceHref(service.slug)),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
