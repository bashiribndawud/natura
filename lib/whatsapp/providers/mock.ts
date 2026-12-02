import type { WhatsAppProvider, WhatsAppSendResult } from "@/lib/whatsapp/types";

/**
 * Local/dev provider — never calls a remote API.
 * Set WHATSAPP_MOCK_FAIL=true to simulate delivery failures.
 */
export function createMockWhatsAppProvider(): WhatsAppProvider {
  return {
    name: "mock",
    async send(input): Promise<WhatsAppSendResult> {
      if (process.env.WHATSAPP_MOCK_FAIL === "true") {
        console.warn(
          "[whatsapp:mock] Simulated failure for",
          input.to,
          input.body.slice(0, 80)
        );
        return {
          ok: false,
          provider: "mock",
          error: "Simulated WhatsApp delivery failure (WHATSAPP_MOCK_FAIL=true).",
          raw: { simulated: true },
        };
      }

      const messageId = `mock_${Date.now()}`;
      console.info("[whatsapp:mock] Sent message", {
        to: input.to,
        messageId,
        preview: input.body.slice(0, 120),
      });

      return {
        ok: true,
        provider: "mock",
        messageId,
        raw: { simulated: true, to: input.to },
      };
    },
  };
}
