"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "cn";

type QuantitySelectorProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  className?: string;
};

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 20,
  disabled = false,
  className,
}: QuantitySelectorProps) {
  const decrease = () => onChange(Math.max(min, value - 1));
  const increase = () => onChange(Math.min(max, value + 1));

  return (
    <div
      className={cn(
        "inline-flex h-11 items-center border border-border bg-background",
        className
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-11 rounded-none"
        onClick={decrease}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
      >
        <Minus className="size-4" strokeWidth={1.5} />
      </Button>

      <span
        className="min-w-10 text-center text-sm tabular-nums text-foreground"
        aria-live="polite"
      >
        {value}
      </span>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-11 rounded-none"
        onClick={increase}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
      >
        <Plus className="size-4" strokeWidth={1.5} />
      </Button>
    </div>
  );
}
