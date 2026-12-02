import type {
  WhatsAppProvider,
  WhatsAppSendInput,
  WhatsAppSendResult,
} from "@/lib/whatsapp/types";

function getConfig() {
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const apiVersion = process.env.WHATSAPP_API_VERSION?.trim() || "v21.0";

  if (!accessToken || !phoneNumberId) {
    return null;
  }

  return { accessToken, phoneNumberId, apiVersion };
}

export function isCloudApiConfigured(): boolean {
  return getConfig() !== null;
}

function normalizeRecipient(to: string): string {
  return to.replace(/[^\d]/g, "");
}

export function createCloudApiWhatsAppProvider(): WhatsAppProvider {
  const config = getConfig();
  if (!config) {
    throw new Error(
      "WhatsApp Cloud API is not configured. Set WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID."
    );
  }

  return {
    name: "cloud_api",
    async send(input: WhatsAppSendInput): Promise<WhatsAppSendResult> {
      const to = normalizeRecipient(input.to);
      if (to.length < 10) {
        return {
          ok: false,
          provider: "cloud_api",
          error: "Invalid WhatsApp recipient number.",
        };
      }

      const url = `https://graph.facebook.com/${config.apiVersion}/${config.phoneNumberId}/messages`;

      const useTemplates =
        process.env.WHATSAPP_USE_TEMPLATES === "true" &&
        Boolean(input.templateName);

      const payload = useTemplates
        ? {
            messaging_product: "whatsapp",
            to,
            type: "template",
            template: {
              name: input.templateName,
              language: {
                code: process.env.WHATSAPP_TEMPLATE_LANGUAGE || "en",
              },
              components: input.templateParams?.length
                ? [
                    {
                      type: "body",
                      parameters: input.templateParams.map((text) => ({
                        type: "text",
                        text,
                      })),
                    },
                  ]
                : undefined,
            },
          }
        : {
            messaging_product: "whatsapp",
            to,
            type: "text",
            text: { body: input.body },
          };

      try {
        const response = await fetch(url, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${config.accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        const raw = (await response.json().catch(() => null)) as Record<
          string,
          unknown
        > | null;

        if (!response.ok) {
          const errorMessage =
            (raw?.error as { message?: string } | undefined)?.message ??
            `WhatsApp API error (${response.status})`;
          console.error("[whatsapp:cloud_api]", errorMessage, raw);
          return {
            ok: false,
            provider: "cloud_api",
            error: errorMessage,
            raw,
          };
        }

        const messages = raw?.messages as Array<{ id?: string }> | undefined;
        return {
          ok: true,
          provider: "cloud_api",
          messageId: messages?.[0]?.id,
          raw,
        };
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "WhatsApp request failed.";
        console.error("[whatsapp:cloud_api]", message);
        return {
          ok: false,
          provider: "cloud_api",
          error: message,
        };
      }
    },
  };
}
