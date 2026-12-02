/**
 * Central brand identity for NATURA.
 * Update name, tagline, logo, and colours here to rebrand the storefront.
 */
export const brand = {
  name: "NATURA",
  tagline: "Pure. Natural. Simple.",
  description:
    "Premium coconut oil, tapioca, and other natural products for everyday living.",
  logo: {
    /** Text mark used when no image logo is set */
    alt: "NATURA",
    /** Set to a public path (e.g. "/logo.svg") when a logo asset is available */
    src: null as string | null,
  },
  colors: {
    primary: "#354C3C",
    sage: "#78866B",
    cream: "#F5F0E6",
    sand: "#D9C5A3",
    terracotta: "#B97856",
    charcoal: "#292929",
  },
  contact: {
    email: "hello@natura.example",
    phone: null as string | null,
    /** E.164 number without + for wa.me links */
    whatsapp: "2348024326361",
  },
  hero: {
    image: "/hero/lifestyle.jpg",
    imageAlt: "NATURA natural products styled in soft natural light",
  },
} as const;

export type Brand = typeof brand;
