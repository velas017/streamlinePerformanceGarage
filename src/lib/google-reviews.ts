import { z } from "zod";
import { sampleReviewSummary, sampleReviews } from "@/content/sample-reviews";
import { env } from "@/lib/env";
import { siteConfig } from "@/lib/site-config";

/**
 * Google reviews for the home page, from the shop's own Business Profile (API
 * v4 `reviews.list`, OAuth with an owner's or manager's refresh token). Only
 * 4- and 5-star reviews with text are shown, newest first, and the section
 * says so: filtering by rating is fine as long as the page never implies these
 * are all the reviews (FTC 16 CFR 465.7(b)). Mirrors lib/instagram.ts:
 * validated, cached with the page's hourly ISR, and never able to break the
 * home page.
 */

export type StarCount = 1 | 2 | 3 | 4 | 5;

export interface GoogleReview {
  readonly id: string;
  readonly author: string;
  readonly photoUrl?: string;
  readonly rating: StarCount;
  readonly text: string;
  /** ISO timestamp of when the review was written. */
  readonly createdAt: string;
}

export interface GoogleReviewsData {
  readonly reviews: readonly GoogleReview[];
  /** Across ALL of the shop's reviews, as Google reports it. */
  readonly averageRating?: number;
  readonly totalReviewCount?: number;
  /** True for the labelled samples shown in mock mode. */
  readonly sample: boolean;
}

export type GoogleReviewsResult =
  | { readonly status: "ok"; readonly data: GoogleReviewsData }
  /** Set up, but Google could not be reached or answered unexpectedly. */
  | { readonly status: "unavailable" }
  | { readonly status: "off" };

export type ReviewsMode = "live" | "mock" | "off";

export const FEATURED_MIN_RATING = 4;
export const FEATURED_LIMIT = 10;
const ANONYMOUS_AUTHOR = "A Google user";
/** Google is asked on every rebuild of the home page; a stalled answer must not hold one up. */
const REQUEST_TIMEOUT_MS = 10_000;

const STAR_COUNTS = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 } as const;

const timestamp = z.string().refine((value) => !Number.isNaN(Date.parse(value)), {
  message: "Invalid timestamp",
});

const reviewSchema = z.object({
  reviewId: z.string(),
  reviewer: z
    .object({
      displayName: z.string().optional(),
      // A photo link that is not a URL costs the photo, not the review.
      profilePhotoUrl: z.url().optional().catch(undefined),
      isAnonymous: z.boolean().optional(),
    })
    .optional(),
  starRating: z.enum(["STAR_RATING_UNSPECIFIED", "ONE", "TWO", "THREE", "FOUR", "FIVE"]),
  comment: z.string().optional(),
  createTime: timestamp,
});

const reviewsResponseSchema = z.object({
  /** Each one is checked on its own (readReviews), so one odd review cannot hide the rest. */
  reviews: z.array(z.unknown()).optional(),
  averageRating: z.number().optional(),
  totalReviewCount: z.number().int().optional(),
});

const tokenResponseSchema = z.object({ access_token: z.string().min(1) });

interface LiveConfig {
  readonly clientId: string;
  readonly clientSecret: string;
  readonly refreshToken: string;
  readonly accountId: string;
  readonly locationId: string;
}

function liveConfig(): LiveConfig | null {
  const { accountId, locationId } = siteConfig.googleBusiness;
  const clientId = env.GOOGLE_BUSINESS_CLIENT_ID;
  const clientSecret = env.GOOGLE_BUSINESS_CLIENT_SECRET;
  const refreshToken = env.GOOGLE_BUSINESS_REFRESH_TOKEN;
  if (!clientId || !clientSecret || !refreshToken || !accountId || !locationId)
    return null;
  return { clientId, clientSecret, refreshToken, accountId, locationId };
}

export function resolveReviewsMode(): ReviewsMode {
  const requested = env.GOOGLE_REVIEWS_MODE;
  const configured = liveConfig() !== null;
  // The live site may show labelled samples while it is in development (client
  // decision 2026-10-27), but only until the API is connected: then real
  // reviews take over even if nobody removes the setting.
  if (requested === "mock") {
    return env.VERCEL_ENV === "production" && configured ? "live" : "mock";
  }
  if (requested) return requested;
  return configured ? "live" : "off";
}

/** Pure: the newest `limit` reviews with at least `minRating` stars and some text. */
export function selectFeaturedReviews(
  reviews: readonly GoogleReview[],
  minRating: number = FEATURED_MIN_RATING,
  limit: number = FEATURED_LIMIT,
): GoogleReview[] {
  return reviews
    .filter((review) => review.rating >= minRating && review.text.trim().length > 0)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, limit);
}

export function normalizeReview(item: z.infer<typeof reviewSchema>): GoogleReview | null {
  if (item.starRating === "STAR_RATING_UNSPECIFIED") return null;
  const named = !item.reviewer?.isAnonymous && Boolean(item.reviewer?.displayName);
  return {
    id: item.reviewId,
    author: named ? (item.reviewer?.displayName ?? ANONYMOUS_AUTHOR) : ANONYMOUS_AUTHOR,
    ...(named && item.reviewer?.profilePhotoUrl
      ? { photoUrl: item.reviewer.profilePhotoUrl }
      : {}),
    rating: STAR_COUNTS[item.starRating],
    text: (item.comment ?? "").trim(),
    createdAt: item.createTime,
  };
}

/** The reviews that have the expected shape and a star rating; the others are skipped and counted in the log. */
function readReviews(items: readonly unknown[]): GoogleReview[] {
  const reviews = items.flatMap((item) => {
    const parsed = reviewSchema.safeParse(item);
    const review = parsed.success ? normalizeReview(parsed.data) : null;
    return review ? [review] : [];
  });
  const skipped = items.length - reviews.length;
  if (skipped > 0) {
    console.error(`[google-reviews] skipped ${skipped} of ${items.length} reviews`);
  }
  return reviews;
}

async function fetchLiveReviews(config: LiveConfig): Promise<GoogleReviewsData> {
  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      refresh_token: config.refreshToken,
      grant_type: "refresh_token",
    }),
  });
  if (!tokenResponse.ok) {
    throw new Error(`Google token endpoint responded ${tokenResponse.status}`);
  }
  const token = tokenResponseSchema.parse(await tokenResponse.json());

  const url = new URL(
    `https://mybusiness.googleapis.com/v4/accounts/${config.accountId}/locations/${config.locationId}/reviews`,
  );
  url.searchParams.set("pageSize", "50");
  url.searchParams.set("orderBy", "updateTime desc");
  const response = await fetch(url, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: { authorization: `Bearer ${token.access_token}` },
  });
  if (!response.ok) throw new Error(`Business Profile API responded ${response.status}`);
  const parsed = reviewsResponseSchema.safeParse(await response.json());
  if (!parsed.success)
    throw new Error("Business Profile API returned an unexpected shape");

  return {
    reviews: selectFeaturedReviews(readReviews(parsed.data.reviews ?? [])),
    averageRating: parsed.data.averageRating,
    totalReviewCount: parsed.data.totalReviewCount,
    sample: false,
  };
}

/**
 * Labelled samples (content/sample-reviews.ts) for while the API is not
 * connected, run through the same selection as live reviews.
 */
function buildSampleReviews(now: Date): GoogleReviewsData {
  const day = 24 * 60 * 60 * 1000;
  const reviews = sampleReviews.map((review, index): GoogleReview => ({
    id: `sample-${index + 1}`,
    author: review.author,
    rating: review.rating,
    text: review.text,
    createdAt: new Date(now.getTime() - review.daysAgo * day).toISOString(),
  }));
  return {
    reviews: selectFeaturedReviews(reviews),
    ...sampleReviewSummary,
    sample: true,
  };
}

/**
 * Never throws: a revoked token or a Google outage must not take the home page
 * down. "off" renders nothing; "unavailable" renders a link to the reviews.
 */
export async function getGoogleReviews(now = new Date()): Promise<GoogleReviewsResult> {
  const mode = resolveReviewsMode();
  if (mode === "off") return { status: "off" };
  if (mode === "mock") return { status: "ok", data: buildSampleReviews(now) };
  const config = liveConfig();
  if (!config) {
    console.error(
      "[google-reviews] live mode needs the OAuth variables and the account/location IDs",
    );
    return { status: "unavailable" };
  }
  try {
    return { status: "ok", data: await fetchLiveReviews(config) };
  } catch (error) {
    console.error("[google-reviews] reviews unavailable:", error);
    return { status: "unavailable" };
  }
}
