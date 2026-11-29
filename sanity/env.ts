/**
 * Sanity CMS Environment Configuration
 * Safe defaults prevent build crashes before NEXT_PUBLIC_SANITY_PROJECT_ID is configured.
 */

export const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01";

export const dataset =
  process.env.NEXT_PUBLIC_SANITY_DATASET || "production";

export const projectId =
  (process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "").trim();

export const isSanityConfigured = Boolean(
  projectId && /^[a-z0-9-]+$/.test(projectId) && projectId !== "unconfigured"
);
