import { cache } from "react";
import { prisma } from "@/lib/prisma";

export type PublicBusinessInfo = {
  appName: string;
  legalName: string;
  supportEmail: string | null;
  address: string | null;
  policyUrls: {
    terms: string;
    privacy: string;
    refunds: string;
    cookies: string;
  };
};

const appName = process.env.NEXT_PUBLIC_APP_NAME || "Course Platform";

const defaults: PublicBusinessInfo = {
  appName,
  legalName: appName,
  supportEmail: null,
  address: null,
  policyUrls: {
    terms: "/legal/terms",
    privacy: "/legal/privacy",
    refunds: "/legal/refunds",
    cookies: "/legal/cookies",
  },
};

/**
 * Public-facing business details for the footer and legal pages.
 * Only exposes fields safe to show anyone (never tax IDs or internal settings).
 * Falls back to defaults if settings are missing or the database is unreachable.
 */
export const getPublicBusinessInfo = cache(
  async (): Promise<PublicBusinessInfo> => {
    try {
      const settings = await prisma.businessSettings.findUnique({
        where: { key: "default" },
        select: {
          legalName: true,
          supportEmail: true,
          addressLine1: true,
          addressLine2: true,
          city: true,
          state: true,
          postalCode: true,
          country: true,
          termsUrl: true,
          privacyUrl: true,
          refundUrl: true,
          cookieUrl: true,
        },
      });
      if (!settings) return defaults;

      const cityLine = [settings.city, settings.state, settings.postalCode]
        .map((part) => part?.trim())
        .filter(Boolean)
        .join(", ");
      const address =
        [settings.addressLine1, settings.addressLine2, cityLine, settings.country]
          .map((part) => part?.trim())
          .filter(Boolean)
          .join(", ") || null;

      return {
        // Brand shown in the UI stays consistent with the navbar.
        appName,
        legalName: settings.legalName?.trim() || appName,
        supportEmail: settings.supportEmail?.trim() || null,
        address,
        policyUrls: {
          terms: settings.termsUrl || defaults.policyUrls.terms,
          privacy: settings.privacyUrl || defaults.policyUrls.privacy,
          refunds: settings.refundUrl || defaults.policyUrls.refunds,
          cookies: settings.cookieUrl || defaults.policyUrls.cookies,
        },
      };
    } catch (error) {
      console.error("Failed to load public business info", error);
      return defaults;
    }
  },
);
