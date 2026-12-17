export type NavLink = {
  label: string;
  href: string;
  type?: "section" | "page";
  visible?: boolean;
};

/** Default public menu. Stored in Navbar.navLinks once the admin saves once. */
export const DEFAULT_NAV_LINKS: NavLink[] = [
  { label: "About", href: "#about", type: "section", visible: true },
  { label: "Experience", href: "#experience", type: "section", visible: true },
  { label: "Skills", href: "#skills", type: "section", visible: true },
  { label: "Projects", href: "#projects", type: "section", visible: true },
  { label: "Blog", href: "/blog", type: "page", visible: true },
  { label: "Media", href: "/media", type: "page", visible: true },
  { label: "Contact", href: "#contact", type: "section", visible: true },
  { label: "Admin", href: "/admin", type: "page", visible: false },
];
