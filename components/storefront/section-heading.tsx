import { cn } from "cn";

type SectionHeadingProps = {
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
};

export function SectionHeading({
  title,
  description,
  align = "left",
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "mb-8 space-y-3 sm:mb-10",
        align === "center" && "text-center",
        className
      )}
    >
      <h2 className="font-heading text-2xl tracking-tight text-foreground sm:text-3xl">
        {title}
      </h2>
      {description ? (
        <p
          className={cn(
            "max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base",
            align === "center" && "mx-auto"
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
