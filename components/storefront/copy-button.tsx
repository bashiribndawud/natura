"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

type CopyButtonProps = {
  value: string;
  label?: string;
};

export function CopyButton({ value, label = "Copy" }: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="rounded-none"
      onClick={handleCopy}
    >
      {copied ? (
        <>
          <Check className="size-3.5" strokeWidth={1.75} />
          Copied
        </>
      ) : (
        <>
          <Copy className="size-3.5" strokeWidth={1.5} />
          {label}
        </>
      )}
    </Button>
  );
}
