import { plain, safeDb } from "@/lib/mongodb";
import Post from "@/models/Post";
import type { Metadata } from "next";
import BlogClientPage from "./BlogClient";
import JsonLd from "@/components/seo/JsonLd";
import { buildBreadcrumbGraph } from "@/lib/jsonld";
import { SITE_NAME, SITE_URL, absoluteUrl, normalizeDescription } from "@/lib/seo";

const description = normalizeDescription(
  "Articles, thoughts and tutorials on software development: Next.js, React, TypeScript, Node.js, Go, databases and shipping production web apps.",
  "Read articles and tutorials on Next.js, React, TypeScript, Node.js and Go by Muhammad Qomarudin, full-stack developer."
);

const ogImageUrl = absoluteUrl(
  `/api/og?title=${encodeURIComponent("Blog")}&description=${encodeURIComponent(description)}`
);

export const metadata: Metadata = {
  title: "Blog — Articles on Next.js, React & Backend Engineering",
  description,
  alternates: { canonical: "/blog" },
  openGraph: {
    title: `Blog | ${SITE_NAME}`,
    description,
    type: "website",
    url: absoluteUrl("/blog"),
    siteName: SITE_NAME,
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} Blog`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `Blog | ${SITE_NAME}`,
    description,
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} Blog`,
      },
    ],
  },
};
export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const posts = await safeDb(
    async () => plain(await Post.find({ published: true })
      .sort({ publishedAt: -1 })
      .select("title slug excerpt coverUrl tags views publishedAt")
      .lean()), []
  );

  const serialized = posts.map((post: any) => ({
    _id: String(post._id),
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt || "",
    coverUrl: post.coverUrl || "",
    tags: post.tags || [],
    views: post.views || 0,
    publishedAt: post.publishedAt ? new Date(post.publishedAt).toISOString() : null,
  }));

  const breadcrumbs = [
    { name: "Home", href: "/" },
    { name: "Blog", href: "/blog" },
  ];

  return (
    <>
      <JsonLd
        data={buildBreadcrumbGraph([
          { name: "Home", url: SITE_URL },
          { name: "Blog", url: absoluteUrl("/blog") },
        ])}
      />
      <BlogClientPage posts={serialized} breadcrumbs={breadcrumbs} />
    </>
  );
}
