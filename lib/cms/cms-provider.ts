/**
 * CMS Provider Router (Feature Flag: CMS_PROVIDER=sheets | sanity)
 * Enables instant 1-line rollback between Google Sheets and Sanity CMS without code changes.
 */

import { isSanityConfigured } from "@/sanity/env";
import { SheetsClient, GoogleSheetsSyncReport } from "./sheets-client";
import { SanityClient } from "./sanity-client";

export type CmsProviderType = "sheets" | "sanity";

export function getActiveCmsProvider(): CmsProviderType {
  const configured = (process.env.CMS_PROVIDER || "sheets").trim().toLowerCase();
  if (configured === "sanity" && isSanityConfigured) {
    return "sanity";
  }
  return "sheets";
}

export async function getCmsSyncReport(
  forceRefresh = false
): Promise<GoogleSheetsSyncReport> {
  if (getActiveCmsProvider() === "sanity") {
    return SanityClient.getLiveSyncReport(forceRefresh);
  }
  return SheetsClient.getLiveSyncReport(forceRefresh);
}
