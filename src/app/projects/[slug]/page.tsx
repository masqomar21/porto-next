import { notFound } from "next/navigation";
import { plain, safeDb } from "@/lib/mongodb";
import Project from "@/models/Project";
import Link from "next/link";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import { buildBreadcrumbGraph } from "@/lib/jsonld";
import {
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
  normalizeDescription,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = (await safeDb(
    async () => plain(await Project.findOne({ slug }).lean()),
    null
  )) as any;
  if (!project) return { title: "Project Not Found" };

  const description = normalizeDescription(
    project.excerpt,
    `${project.title} — a software engineering project by ${SITE_NAME}.`
  );
  const ogImageUrl = `/api/og?title=${encodeURIComponent(
    project.title
  )}&description=${encodeURIComponent(description)}&type=Project&image=${encodeURIComponent(project.coverUrl || "")}`;

  return {
    title: project.title,
    description,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: {
      title: project.title,
      description,
      type: "article",
      url: absoluteUrl(`/projects/${slug}`),
      siteName: SITE_NAME,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: project.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const project = await safeDb(
    async () => plain(await Project.findOne({ slug }).lean()),
    null
  );

  if (!project) {
    notFound();
  }

  const serializedProject = project || {};
  const year = serializedProject.publishedAt
    ? new Date(serializedProject.publishedAt).getFullYear()
    : new Date().getFullYear();

  const projectUrl = absoluteUrl(`/projects/${serializedProject.slug}`);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: serializedProject.title,
    description: normalizeDescription(
      serializedProject.excerpt,
      serializedProject.title
    ),
    ...(serializedProject.coverUrl && { image: serializedProject.coverUrl }),
    url: projectUrl,
    ...(serializedProject.tags?.length && {
      keywords: serializedProject.tags.join(", "),
    }),
    ...(serializedProject.liveUrl && { sameAs: serializedProject.liveUrl }),
    ...(serializedProject.githubUrl && {
      codeRepository: serializedProject.githubUrl,
    }),
    author: { "@id": `${SITE_URL}/#person`, "@type": "Person", name: SITE_NAME },
    ...(serializedProject.publishedAt && {
      datePublished: serializedProject.publishedAt,
    }),
    ...(serializedProject.updatedAt && {
      dateModified: serializedProject.updatedAt,
    }),
  };

  const breadcrumbs = [
    { name: "Home", href: "/" },
    { name: "Projects", href: "/projects" },
    { name: serializedProject.title, href: `/projects/${serializedProject.slug}` },
  ];

  return (
    <div className="bg-background min-h-screen py-28 md:py-36 px-6">
      <JsonLd data={jsonLd} />
      <JsonLd
        data={buildBreadcrumbGraph([
          { name: "Home", url: SITE_URL },
          { name: "Projects", url: absoluteUrl("/projects") },
          { name: serializedProject.title, url: projectUrl },
        ])}
      />
      <article className="max-w-4xl mx-auto flex flex-col gap-10">
        <Breadcrumbs items={breadcrumbs} />

        <header className="flex flex-col gap-4 pb-8 border-b border-border/60">
          <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
            <span>{year}</span>
            <span aria-hidden="true">•</span>
            <span className="text-primary font-medium">CASE STUDY</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-foreground leading-tight">
            {serializedProject.title}
          </h1>

          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            {serializedProject.excerpt}
          </p>

          {serializedProject.tags && serializedProject.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {serializedProject.tags.map((tag: string) => (
                <span
                  key={tag}
                  className="font-mono text-xs px-3 py-1 rounded-full bg-secondary/80 text-foreground/80 font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Action Links */}
          <div className="flex flex-wrap gap-3 pt-4">
            {serializedProject.liveUrl && (
              <a
                href={serializedProject.liveUrl}
                target="_blank"
                rel="nofollow noopener noreferrer"
                className="px-5 py-2.5 bg-foreground text-background hover:opacity-90 rounded-full font-mono text-xs font-medium transition-opacity inline-flex items-center gap-1.5"
              >
                <span>Open live demo</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
            {serializedProject.githubUrl && (
              <a
                href={serializedProject.githubUrl}
                target="_blank"
                rel="nofollow noopener noreferrer"
                className="px-5 py-2.5 bg-card border border-border text-foreground hover:bg-secondary rounded-full font-mono text-xs font-medium transition-colors"
              >
                View source code
              </a>
            )}
          </div>
        </header>

        {/* Cover Image Container */}
        {serializedProject.coverUrl && (
          <div className="relative w-full aspect-[16/9] rounded-3xl overflow-hidden border border-border/70 bg-muted/40 shadow-xs">
            <img
              src={serializedProject.coverUrl}
              alt={`${serializedProject.title} project preview`}
              width={1200}
              height={675}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Article Body */}
        <div
          className="prose dark:prose-invert max-w-none font-sans text-sm sm:text-base leading-relaxed text-foreground/85 pt-4"
          dangerouslySetInnerHTML={{ __html: serializedProject.content.replaceAll("<pre>", '<pre tabindex="0">') }}
        />

        <footer className="pt-8 border-t border-border/60">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-foreground transition-colors w-fit"
          >
            <span>← Back to all projects</span>
          </Link>
        </footer>
      </article>
    </div>
  );
}
