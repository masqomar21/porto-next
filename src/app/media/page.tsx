import { Metadata } from 'next';
import { plain, safeDb } from '@/lib/mongodb';
import MediaAsset from '@/models/MediaAsset';
import MediaGalleryClient from './MediaGalleryClient';
import Breadcrumbs from '@/components/seo/Breadcrumbs';
import JsonLd from '@/components/seo/JsonLd';
import { buildBreadcrumbGraph } from '@/lib/jsonld';
import { SITE_NAME, SITE_URL, absoluteUrl, normalizeDescription } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Media Gallery — Screenshots, Visuals & Assets',
  description: normalizeDescription(
    'Media gallery of Muhammad Qomarudin: screenshots, interface visuals, diagrams and design assets from web application and SDK projects.'
  ),
  alternates: { canonical: '/media' },
  openGraph: {
    title: `Media Gallery | ${SITE_NAME}`,
    description: normalizeDescription(
      'Media gallery of Muhammad Qomarudin: screenshots, interface visuals, diagrams and design assets from web application and SDK projects.'
    ),
    type: 'website',
    siteName: SITE_NAME,
    url: absoluteUrl('/media'),
  },
  twitter: {
    card: 'summary_large_image',
    title: `Media Gallery | ${SITE_NAME}`,
    description: normalizeDescription(
      'Media gallery of Muhammad Qomarudin: screenshots, interface visuals, diagrams and design assets from web application and SDK projects.'
    ),
  },
};

export const dynamic = 'force-dynamic';

export default async function PublicMediaPage() {
  const rawAssets = await safeDb(
    async () => plain(await MediaAsset.find().sort({ createdAt: -1 }).lean()), []
  );

  const assets = rawAssets.map((asset: any) => ({
    id: String(asset._id),
    filename: asset.filename,
    url: asset.url,
    mimeType: asset.mimeType || 'image/jpeg',
    createdAt: asset.createdAt ? new Date(asset.createdAt).toISOString() : new Date().toISOString(),
  }));

  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: 'Media', href: '/media' },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground py-28 md:py-36 px-6">
      <JsonLd
        data={buildBreadcrumbGraph([
          { name: 'Home', url: SITE_URL },
          { name: 'Media', url: absoluteUrl('/media') },
        ])}
      />
      <div className="max-w-5xl mx-auto flex flex-col gap-10">
        <div className="flex flex-col gap-3 pb-8 border-b border-border/60">
          <Breadcrumbs items={breadcrumbs} />
          <span className="text-xs font-mono font-semibold text-primary uppercase tracking-widest">
            Visual Assets
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-foreground">
            Media Gallery
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Collection of visual assets, screenshots, and media highlights ({assets.length} items)
          </p>
        </div>

        <MediaGalleryClient initialAssets={assets} />
      </div>
    </div>
  );
}
