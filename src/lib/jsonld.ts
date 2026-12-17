import { SITE_NAME, SITE_URL, normalizeSocialUrl } from "@/lib/seo";

export type ContactLike = {
  email?: string;
  phone?: string;
  address?: string;
  addressLocality?: string;
  addressRegion?: string;
  postalCode?: string;
  addressCountry?: string;
  socialLinks?: { platform?: string; url?: string }[];
};

function postalAddress(contact: ContactLike) {
  const address: Record<string, string> = {};
  if (contact.address) address.streetAddress = contact.address;
  if (contact.addressLocality) address.addressLocality = contact.addressLocality;
  if (contact.addressRegion) address.addressRegion = contact.addressRegion;
  if (contact.postalCode) address.postalCode = contact.postalCode;
  if (contact.addressCountry) address.addressCountry = contact.addressCountry;
  if (Object.keys(address).length === 0) return undefined;
  return { "@type": "PostalAddress", ...address };
}

/**
 * Sitewide structured data: WebSite + Organization + Person.
 * The Organization node is what the SEO audit looks for (LocalBusiness /
 * Organization JSON-LD) and gives Google an entity to attach sameAs + contact
 * details to.
 */
export function buildSiteGraph({
  contact,
  logoUrl,
  name = SITE_NAME,
  description,
  imageUrl,
  roles,
}: {
  contact: ContactLike;
  logoUrl?: string;
  name?: string;
  description?: string;
  imageUrl?: string;
  roles?: string[];
}) {
  const sameAs = (contact.socialLinks || [])
    .map((link) => link.url)
    .filter((url): url is string => Boolean(url))
    .map(normalizeSocialUrl);

  const address = postalAddress(contact);

  const organization: Record<string, unknown> = {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name,
    url: SITE_URL,
    ...(logoUrl && { logo: { "@type": "ImageObject", url: logoUrl } }),
    ...(imageUrl && { image: imageUrl }),
    ...(description && { description }),
    ...(contact.email && { email: contact.email }),
    ...(contact.phone && { telephone: contact.phone }),
    ...(address && { address }),
    ...(sameAs.length > 0 && { sameAs }),
    founder: { "@id": `${SITE_URL}/#person` },
    ...((contact.email || contact.phone) && {
      contactPoint: [
        {
          "@type": "ContactPoint",
          contactType: "technical support",
          ...(contact.email && { email: contact.email }),
          ...(contact.phone && { telephone: contact.phone }),
          availableLanguage: ["English", "Indonesian"],
        },
      ],
    }),
  };

  const person: Record<string, unknown> = {
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name,
    url: SITE_URL,
    ...(imageUrl && { image: imageUrl }),
    ...(roles?.length && { jobTitle: roles[0] }),
    ...(description && { description }),
    ...(contact.email && { email: contact.email }),
    ...(contact.phone && { telephone: contact.phone }),
    ...(address && { address }),
    ...(sameAs.length > 0 && { sameAs }),
    worksFor: { "@id": `${SITE_URL}/#organization` },
  };

  const website: Record<string, unknown> = {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name,
    ...(description && { description }),
    inLanguage: "en",
    publisher: { "@id": `${SITE_URL}/#organization` },
  };

  return {
    "@context": "https://schema.org",
    "@graph": [website, organization, person],
  };
}

export function buildBreadcrumbGraph(
  items: { name: string; url: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
