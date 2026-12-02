export type NavItem = {
  label: string;
  href: string;
};

/** Minimal storefront navigation */
export const mainNav: NavItem[] = [{ label: "Shop", href: "/shop" }];

export const footerNav: NavItem[] = [
  { label: "Shop", href: "/shop" },
  { label: "WhatsApp", href: "/#contact" },
];

export const footerLegal: NavItem[] = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];
