import "server-only";

import {
  createCloudApiWhatsAppProvider,
  isCloudApiConfigured,
} from "@/lib/whatsapp/providers/cloud-api";
import { createMockWhatsAppProvider } from "@/lib/whatsapp/providers/mock";
import type { WhatsAppProvider } from "@/lib/whatsapp/types";

export function getWhatsAppProvider(): WhatsAppProvider {
  const forced = process.env.WHATSAPP_PROVIDER?.trim().toLowerCase();

  if (forced === "mock") {
    return createMockWhatsAppProvider();
  }

  if (forced === "cloud_api" || isCloudApiConfigured()) {
    if (!isCloudApiConfigured()) {
      console.warn(
        "[whatsapp] Cloud API requested but credentials missing — using mock provider."
      );
      return createMockWhatsAppProvider();
    }
    return createCloudApiWhatsAppProvider();
  }

  return createMockWhatsAppProvider();
}
