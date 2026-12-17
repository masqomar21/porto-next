import { plain, safeDb } from "@/lib/mongodb";
import Project from "@/models/Project";
import ProjectsClientPage from "./ProjectsClient";
import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import { buildBreadcrumbGraph } from "@/lib/jsonld";
import { SITE_NAME, SITE_URL, absoluteUrl, normalizeDescription } from "@/lib/seo";

const description = normalizeDescription(
  "Portfolio of software engineering projects by Muhammad Qomarudin: web apps, SDKs, IoT dashboards and open-source tools built with Next.js, Go, TypeScript and PostgreSQL."
);

const ogImageUrl = absoluteUrl(
  `/api/og?title=${encodeURIComponent("Projects")}&description=${encodeURIComponent(description)}`
);

export const metadata: Metadata = {
  title: "Projects — Web Apps, SDKs & Open-Source Work",
  description,
  alternates: { canonical: "/projects" },
  openGraph: {
    title: `Projects | ${SITE_NAME}`,
    description,
    type: "website",
    locale: "en_US",
    siteName: SITE_NAME,
    url: absoluteUrl("/projects"),
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} Projects`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `Projects | ${SITE_NAME}`,
    description,
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} Projects`,
      },
    ],
  },
};

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const projects = await safeDb(
    async () => plain(await Project.find({})
      .sort({ order: 1 })
      .select("title slug excerpt coverUrl tags liveUrl githubUrl publishedAt")
      .lean()), []
  );

  const serializedProjects = projects.map((p: any) => ({
    _id: String(p._id),
    title: p.title,
    slug: p.slug,
    excerpt: p.excerpt || "",
    coverUrl: p.coverUrl || "",
    tags: p.tags || [],
    liveUrl: p.liveUrl || "",
    githubUrl: p.githubUrl || "",
    publishedAt: p.publishedAt ? new Date(p.publishedAt).toISOString() : null,
  }));

  const breadcrumbs = [
    { name: "Home", href: "/" },
    { name: "Projects", href: "/projects" },
  ];

  return (
    <>
      <JsonLd
        data={buildBreadcrumbGraph([
          { name: "Home", url: SITE_URL },
          { name: "Projects", url: absoluteUrl("/projects") },
        ])}
      />
      <ProjectsClientPage projects={serializedProjects} breadcrumbs={breadcrumbs} />
    </>
  );
}
