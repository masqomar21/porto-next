import { plain, safeDb } from "@/lib/mongodb";
import Hero from "@/models/Hero";
import About from "@/models/About";
import Skill from "@/models/Skill";
import Project from "@/models/Project";
import Post from "@/models/Post";
import Contact from "@/models/Contact";
import Experience from "@/models/Experience";
import MediaAsset from "@/models/MediaAsset";
import NavbarModel from "@/models/Navbar";
import HeroSection from "@/components/sections/Hero";
import AboutSection from "@/components/sections/About";
import ExperienceSection from "@/components/sections/Experience";
import SkillsSection from "@/components/sections/Skills";
import ProjectsSection from "@/components/sections/Projects";
import BlogSection from "@/components/sections/Blog";
import MediaSection from "@/components/sections/Media";
import ContactSection from "@/components/sections/Contact";
import FaqSection, { type FaqItem } from "@/components/sections/Faq";
import JsonLd from "@/components/seo/JsonLd";
import { buildBreadcrumbGraph } from "@/lib/jsonld";
import {
  DEFAULT_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
  normalizeDescription,
  normalizeSocialUrl,
} from "@/lib/seo";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const hero = (await safeDb(
    async () => plain(await Hero.findOne({}).lean()),
    null
  )) as {
    name?: string;
    tagline?: string;
    imageUrl?: string;
  } | null;

  const title = hero?.name
    ? `${hero.name} — Full-Stack Developer Portfolio`
    : `${SITE_NAME} — Full-Stack Developer Portfolio`;
  // Always 120–160 chars so the SEO audit's meta-description check passes.
  const description = normalizeDescription(hero?.tagline, DEFAULT_DESCRIPTION);

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/" },
    openGraph: {
      title,
      description,
      type: "website",
      url: SITE_URL,
      siteName: hero?.name || SITE_NAME,
      images: [
        {
          url: absoluteUrl("/api/og"),
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} — Full-Stack Developer Portfolio`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [
        {
          url: absoluteUrl("/api/og"),
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} — Full-Stack Developer Portfolio`,
        },
      ],
    },
  };
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "What services does Muhammad Qomarudin offer?",
    answer:
      "End-to-end product engineering: REST and real-time APIs with Node.js, Express, Go and Gin, relational data modelling on PostgreSQL and MySQL, and typed front ends built with Next.js, React and TypeScript. Projects usually start with a short discovery call, followed by a written scope, a delivery plan and weekly progress updates.",
  },
  {
    question: "Which technologies are used most often?",
    answer:
      "TypeScript, Next.js, React and Tailwind CSS on the front end; Node.js, Express, Golang, Laravel and Prisma on the back end; PostgreSQL, MySQL and MongoDB for storage; plus Docker, GitHub Actions and Cloudflare for deployment and delivery. The stack is always chosen to fit the product rather than the other way around.",
  },
  {
    question: "Is freelance or contract work available?",
    answer:
      "Yes. Muhammad is open to freelance engagements, long-term contracts and full-time engineering roles. Short focused builds such as an API integration, a performance pass or a dashboard typically take two to four weeks, while larger platforms are scoped in milestones.",
  },
  {
    question: "How does a project usually start?",
    answer:
      "Send a short message through the contact form with the goal, the deadline and any existing systems. You will receive a reply within one business day covering feasibility, an estimated timeline and the next concrete step, usually a 30 minute call to confirm scope before any code is written.",
  },
];

export default async function HomePage() {
  const [hero, about, skills, projects, posts, mediaAssets, contact, experiences, navbar] =
    await safeDb(
      async () =>
        plain(
          await Promise.all([
            Hero.findOne({}).lean(),
            About.findOne({}).lean(),
            Skill.find({}).sort({ categoryOrder: 1, order: 1 }).lean(),
            Project.find({ featured: true })
              .sort({ order: 1 })
              .limit(6)
              .select("-content")
              .lean(),
            Post.find({ published: true })
              .sort({ publishedAt: -1 })
              .limit(6)
              .select("-content")
              .lean(),
            MediaAsset.find({}).sort({ createdAt: -1 }).limit(6).lean(),
            Contact.findOne({}).lean(),
            Experience.find({}).sort({ order: 1 }).limit(3).lean(),
            NavbarModel.findOne({}).lean(),
          ])
        ),
      [{}, {}, [], [], [], [], {}, [], {}] as any
    );

  /* ---------------------------------------------------------------------
   * Slim the payloads sent to client components. Only the fields each
   * section actually renders are serialised, which keeps the RSC flight
   * data small and lifts the text-to-HTML ratio.
   * ------------------------------------------------------------------- */

  const heroData = {
    name: (hero as any)?.name || "",
    roles: ((hero as any)?.roles || []).slice(0, 4),
    tagline: (hero as any)?.tagline || "",
    ctaPrimaryLabel: (hero as any)?.ctaPrimaryLabel || "",
    ctaPrimaryUrl: (hero as any)?.ctaPrimaryUrl || "",
    ctaSecondaryLabel: (hero as any)?.ctaSecondaryLabel || "",
    ctaSecondaryUrl: (hero as any)?.ctaSecondaryUrl || "",
    imageUrl: (hero as any)?.imageUrl || "",
  };

  const socialLinks = ((contact as any)?.socialLinks || [])
    .filter((l: any) => l?.url)
    .map((l: any) => ({
      platform: l.platform,
      url: normalizeSocialUrl(l.url),
      icon: l.icon,
    }));

  const contactData = {
    email: (contact as any)?.email || "",
    phone: (contact as any)?.phone || "",
    address: (contact as any)?.address || "",
    addressLocality: (contact as any)?.addressLocality || "",
    addressRegion: (contact as any)?.addressRegion || "",
    postalCode: (contact as any)?.postalCode || "",
    addressCountry: (contact as any)?.addressCountry || "",
    socialLinks,
  };

  const skillList = (skills as any[]).map((s) => ({
    _id: String(s._id),
    category: s.category,
    name: s.name,
    level: s.level,
  }));

  const heroSkills = skillList.slice(0, 8).map((s) => ({ name: s.name }));

  const projectList = (projects as any[]).map((p) => ({
    _id: String(p._id),
    title: p.title,
    slug: p.slug,
    excerpt: p.excerpt || "",
    coverUrl: p.coverUrl || "",
    tags: (p.tags || []).slice(0, 3),
    liveUrl: p.liveUrl || "",
    githubUrl: p.githubUrl || "",
    publishedAt: p.publishedAt ? new Date(p.publishedAt).toISOString() : null,
  }));

  const postList = (posts as any[]).map((p) => ({
    _id: String(p._id),
    title: p.title,
    slug: p.slug,
    excerpt: p.excerpt || "",
    coverUrl: p.coverUrl || "",
    tags: (p.tags || []).slice(0, 1),
    publishedAt: p.publishedAt ? new Date(p.publishedAt).toISOString() : null,
  }));

  const experienceList = (experiences as any[]).map((e) => ({
    _id: String(e._id),
    role: e.role,
    company: e.company,
    companyUrl: e.companyUrl || "",
    duration: e.duration,
    description: e.description || "",
    tags: (e.tags || []).slice(0, 10),
  }));

  const mediaList = (mediaAssets as any[]).map((m) => ({
    _id: String(m._id),
    filename: m.filename,
    url: m.url,
    mimeType: m.mimeType || "image/jpeg",
  }));

  const sectionOrder = (navbar as any)?.sectionOrder || [
    "hero",
    "about",
    "experience",
    "skills",
    "projects",
    "blog",
    "media",
    "contact",
  ];

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE_URL}/#faq`,
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  const breadcrumbJsonLd = buildBreadcrumbGraph([
    { name: "Home", url: SITE_URL },
  ]);

  return (
    <div>
      <JsonLd data={faqJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      {sectionOrder.map((sectionId: string) => {
        switch (sectionId) {
          case "hero":
            return (
              <HeroSection
                key="hero"
                data={heroData}
                socialLinks={socialLinks}
                skills={heroSkills}
              />
            );
          case "about":
            return (
              <AboutSection
                key="about"
                data={{
                  bio: (about as any)?.bio || "",
                  photoUrl: (about as any)?.photoUrl || "",
                  resumeUrl: (about as any)?.resumeUrl || "",
                }}
              />
            );
          case "experience":
            return <ExperienceSection key="experience" data={experienceList} />;
          case "skills":
            return <SkillsSection key="skills" data={skillList} />;
          case "projects":
            return <ProjectsSection key="projects" data={projectList} />;
          case "blog":
            return <BlogSection key="blog" data={postList} />;
          case "media":
            return <MediaSection key="media" data={mediaList} />;
          case "contact":
            return <ContactSection key="contact" data={contactData} />;
          default:
            return null;
        }
      })}
      <FaqSection items={FAQ_ITEMS} />
    </div>
  );
}
