"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ParticleBackdrop from "@/components/ui/particle-backdrop";

export default function LayoutWrapper({
  children,
  navbarData,
  contactData,
}: {
  children: React.ReactNode;
  navbarData: any;
  contactData: any;
}) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      {/* Keyboard users can jump straight to the content. */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[1100] focus:px-4 focus:py-2 focus:rounded-full focus:bg-foreground focus:text-background focus:font-mono focus:text-xs"
      >
        Skip to main content
      </a>
      <ParticleBackdrop />
      <Navbar navbarData={navbarData} />
      <main id="main-content" className="flex-1 relative z-10">
        {children}
      </main>
      <Footer contactData={contactData} />
    </>
  );
}
