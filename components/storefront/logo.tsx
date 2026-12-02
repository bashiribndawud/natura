import Image from "next/image";
import Link from "next/link";
import { brand } from "@/config/brand";
import { cn } from "cn";

type LogoProps = {
  className?: string;
  priority?: boolean;
};

export function Logo({ className, priority = false }: LogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "font-heading text-xl tracking-[0.12em] text-foreground transition-opacity hover:opacity-80 sm:text-2xl",
        className
      )}
      aria-label={`${brand.name} home`}
    >
      {brand.logo.src ? (
        <Image
          src={brand.logo.src}
          alt={brand.logo.alt}
          width={140}
          height={40}
          priority={priority}
          className="h-8 w-auto"
        />
      ) : (
        <span>{brand.name}</span>
      )}
    </Link>
  );
}
