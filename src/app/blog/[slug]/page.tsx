import { notFound } from "next/navigation";
import { plain, safeDb } from "@/lib/mongodb";
import Post from "@/models/Post";
import ViewCounter from "./ViewCounter";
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
  const post = (await safeDb(
    async () => plain(await Post.findOne({ slug, published: true }).lean()),
    null
  )) as any;
  if (!post) return { title: "Post Not Found" };

  const description = normalizeDescription(
    post.excerpt,
    `${post.title} — an article by ${SITE_NAME} on full-stack web development.`
  );
  const ogImageUrl = `/api/og?title=${encodeURIComponent(
    post.title
  )}&description=${encodeURIComponent(description)}&type=Blog&image=${encodeURIComponent(post.coverUrl || "")}`;

  return {
    title: post.title,
    description,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      title: post.title,
      description,
      type: "article",
      url: absoluteUrl(`/blog/${slug}`),
      siteName: SITE_NAME,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      tags: post.tags,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await safeDb(
    async () => plain(await Post.findOne({ slug, published: true }).lean()),
    null
  );

  if (!post) {
    notFound();
  }

  const serializedPost = post || {};
  const dateStr = new Date(serializedPost.publishedAt).toLocaleDateString(
    "en-US",
    {
      month: "long",
      day: "numeric",
      year: "numeric",
    }
  );

  const postUrl = absoluteUrl(`/blog/${serializedPost.slug}`);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: serializedPost.title,
    description: normalizeDescription(serializedPost.excerpt, serializedPost.title),
    ...(serializedPost.coverUrl && { image: serializedPost.coverUrl }),
    datePublished: serializedPost.publishedAt,
    dateModified: serializedPost.updatedAt || serializedPost.publishedAt,
    url: postUrl,
    ...(serializedPost.tags?.length && {
      keywords: serializedPost.tags.join(", "),
    }),
    author: { "@id": `${SITE_URL}/#person`, "@type": "Person", name: SITE_NAME },
    publisher: { "@id": `${SITE_URL}/#organization` },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": postUrl,
    },
  };

  const breadcrumbs = [
    { name: "Home", href: "/" },
    { name: "Blog", href: "/blog" },
    { name: serializedPost.title, href: `/blog/${serializedPost.slug}` },
  ];

  return (
    <div className="bg-background min-h-screen py-28 md:py-36 px-6">
      <JsonLd data={jsonLd} />
      <JsonLd
        data={buildBreadcrumbGraph([
          { name: "Home", url: SITE_URL },
          { name: "Blog", url: absoluteUrl("/blog") },
          { name: serializedPost.title, url: postUrl },
        ])}
      />
      <article className="max-w-4xl mx-auto flex flex-col gap-10">
        <Breadcrumbs items={breadcrumbs} />

        <header className="flex flex-col gap-4 pb-8 border-b border-border/60">
          <div className="flex items-center gap-3 font-mono text-xs text-muted-foreground">
            <time dateTime={serializedPost.publishedAt}>{dateStr}</time>
            <span aria-hidden="true">•</span>
            <span>{serializedPost.views} views</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-foreground leading-tight">
            {serializedPost.title}
          </h1>

          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            {serializedPost.excerpt}
          </p>

          {serializedPost.tags && serializedPost.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {serializedPost.tags.map((tag: string) => (
                <span
                  key={tag}
                  className="font-mono text-xs px-3 py-1 rounded-full bg-secondary/80 text-foreground/80 font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </header>

        {/* Cover Image Container */}
        {serializedPost.coverUrl && (
          <div className="relative w-full aspect-[16/9] rounded-3xl overflow-hidden border border-border/70 bg-muted/40 shadow-xs">
            <img
              src={serializedPost.coverUrl}
              alt={`Cover image for ${serializedPost.title}`}
              width={1200}
              height={675}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div
          className="prose dark:prose-invert max-w-none font-sans text-sm sm:text-base leading-relaxed text-foreground/85 pt-4"
          dangerouslySetInnerHTML={{ __html: serializedPost.content.replaceAll("<pre>", '<pre tabindex="0">') }}
        />

        <footer className="pt-8 border-t border-border/60 flex flex-col gap-4">
          <ViewCounter slug={serializedPost.slug} />
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-foreground transition-colors w-fit"
          >
            <span>← Back to all articles</span>
          </Link>
        </footer>
      </article>
    </div>
  );
}
