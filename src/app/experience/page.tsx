import { plain, safeDb } from "@/lib/mongodb";
import Experience from "@/models/Experience";
import type { Metadata } from "next";
import ExperienceClientPage from "./ExperienceClient";
import JsonLd from "@/components/seo/JsonLd";
import { buildBreadcrumbGraph } from "@/lib/jsonld";
import { SITE_NAME, SITE_URL, absoluteUrl, normalizeDescription } from "@/lib/seo";

const description = normalizeDescription(
  "Work experience timeline of Muhammad Qomarudin: back-end and full-stack engineering roles building REST APIs, real-time services and internal platforms with Go, Node.js, Laravel and PostgreSQL."
);

const ogImageUrl = absoluteUrl(
  `/api/og?title=${encodeURIComponent("Experience Timeline")}&description=${encodeURIComponent(description)}`
);

export const metadata: Metadata = {
  title: "Experience — Back-End & Full-Stack Engineering Timeline",
  description,
  alternates: { canonical: "/experience" },
  openGraph: {
    title: `Experience Timeline | ${SITE_NAME}`,
    description,
    type: "website",
    siteName: SITE_NAME,
    url: absoluteUrl("/experience"),
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} Experience Timeline`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `Experience Timeline | ${SITE_NAME}`,
    description,
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} Experience Timeline`,
      },
    ],
  },
};

export const dynamic = "force-dynamic";

export default async function PublicExperiencePage() {
  const experiences = await safeDb(
    async () => plain(await Experience.find({}).sort({ order: 1 }).lean()), []
  );
  const serialized = experiences.map((e: any) => ({
    _id: String(e._id),
    role: e.role,
    company: e.company,
    companyUrl: e.companyUrl || "",
    duration: e.duration,
    description: e.description || "",
    tags: e.tags || [],
    links: e.links || [],
    order: e.order ?? 0,
  }));

  const breadcrumbs = [
    { name: "Home", href: "/" },
    { name: "Experience", href: "/experience" },
  ];

  return (
    <>
      <JsonLd
        data={buildBreadcrumbGraph([
          { name: "Home", url: SITE_URL },
          { name: "Experience", url: absoluteUrl("/experience") },
        ])}
      />
      <ExperienceClientPage experiences={serialized} breadcrumbs={breadcrumbs} />
    </>
  );
}
