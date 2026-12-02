export type WhatsAppEventType =
  | "ORDER_RECEIVED"
  | "PAYMENT_CONFIRMED"
  | "ORDER_DISPATCHED";

export type WhatsAppSendInput = {
  to: string;
  body: string;
  /** Optional Cloud API template name when templates are enabled */
  templateName?: string;
  templateParams?: string[];
};

export type WhatsAppSendResult = {
  ok: boolean;
  provider: string;
  messageId?: string;
  error?: string;
  raw?: unknown;
};

export type WhatsAppProvider = {
  readonly name: string;
  send(input: WhatsAppSendInput): Promise<WhatsAppSendResult>;
};
