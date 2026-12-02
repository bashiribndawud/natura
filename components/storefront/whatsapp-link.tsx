import { MessageCircle } from "lucide-react";
import { brand } from "@/config/brand";
import { cn } from "cn";

type WhatsAppLinkProps = {
  className?: string;
  label?: string;
  message?: string;
};

export function WhatsAppLink({
  className,
  label = "Chat on WhatsApp",
  message = `Hello ${brand.name}, I would like to know more about your products.`,
}: WhatsAppLinkProps) {
  const href = `https://wa.me/${brand.contact.whatsapp}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center gap-2 text-sm tracking-wide text-foreground transition-colors hover:text-primary",
        className
      )}
    >
      <MessageCircle className="size-4" strokeWidth={1.5} />
      {label}
    </a>
  );
}
