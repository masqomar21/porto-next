"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import { ImageUpload } from "@/components/ui/image-upload";
import { DEFAULT_NAV_LINKS, type NavLink } from "@/lib/nav";

type Navdata = {
  title: string;
  imageUrl: string;
  darkImageUrl: string;
};

const sectionNames: Record<string, string> = {
  hero: "Hero Section",
  about: "Biography (About)",
  experience: "Work Experience",
  skills: "Main Skills",
  projects: "Featured Projects",
  blog: "Blog Publications",
  media: "Media Gallery",
  faq: "FAQ Section",
  contact: "Contact Section",
};

export default function NavbarAdminPage() {
  const [data, setData] = useState<Navdata>({
    title: "",
    imageUrl: "",
    darkImageUrl: "",
  });
  const [sectionOrder, setSectionOrder] = useState<string[]>([]);
  const [draggedSection, setDraggedSection] = useState<string | null>(null);
  const [navLinks, setNavLinks] = useState<NavLink[]>(DEFAULT_NAV_LINKS);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    msg: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/admin/navbar", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setData({
          title: d.title || "",
          imageUrl: d.imageUrl || "",
          darkImageUrl: d.darkImageUrl || "",
        });
        setSectionOrder(
          d.sectionOrder && d.sectionOrder.length > 0
            ? d.sectionOrder
            : [
                "hero",
                "about",
                "experience",
                "skills",
                "projects",
                "blog",
                "media",
                "faq",
                "contact",
              ],
        );
        setNavLinks(
          Array.isArray(d.navLinks) && d.navLinks.length
            ? d.navLinks
            : DEFAULT_NAV_LINKS,
        );
      });
  }, []);

  const handleDragStart = (sectionId: string) => {
    setDraggedSection(sectionId);
  };

  const handleDragOver = (e: React.DragEvent, targetSection: string) => {
    e.preventDefault();
    if (!draggedSection || draggedSection === targetSection) return;

    const draggedIdx = sectionOrder.indexOf(draggedSection);
    const targetIdx = sectionOrder.indexOf(targetSection);
    if (draggedIdx === -1 || targetIdx === -1) return;

    const updated = [...sectionOrder];
    const [draggedItem] = updated.splice(draggedIdx, 1);
    updated.splice(targetIdx, 0, draggedItem);

    console.log(updated);

    setSectionOrder(updated);
  };

  const handleDragEnd = () => {
    setDraggedSection(null);
  };

  const handleNavDrag = (from: number, to: number) => {
    if (from === to || from < 0 || to < 0) return;
    setNavLinks((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const updateNavLink = (index: number, patch: Partial<NavLink>) => {
    setNavLinks((prev) =>
      prev.map((link, i) => (i === index ? { ...link, ...patch } : link)),
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/navbar", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: data.title,
          imageUrl: data.imageUrl,
          darkImageUrl: data.darkImageUrl,
          sectionOrder,
          navLinks,
        }),
      });
      if (!res.ok) throw new Error("Save failed");
      setToast({ type: "success", msg: "Navbar & section ordering saved!" });
    } catch {
      setToast({ type: "error", msg: "Failed to save. Please try again." });
    } finally {
      setSaving(false);
      setTimeout(() => setToast(null), 3000);
    }
  };

  return (
    <div className="space-y-6 w-full animate-in fade-in duration-300">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
          NavBar & Ordering
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage the NavBar details and drag sections to reorder the landing
          page layout.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-6 bg-card border border-border p-6 rounded-xl shadow-sm"
      >
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Title
          </label>
          <Input
            value={data.title}
            onChange={(e) => setData((p) => ({ ...p, title: e.target.value }))}
            placeholder="My Portfolio"
            className="bg-muted/30 border-border focus-visible:ring-violet-500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Logo Image (Light Mode)
            </label>
            <ImageUpload
              folder="navbar"
              value={data.imageUrl}
              onChange={(url) => setData((p) => ({ ...p, imageUrl: url }))}
              allowedTypes={[
                "image/png",
                "image/jpeg",
                "image/webp",
                "image/svg+xml",
              ]}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Logo Image (Dark Mode)
            </label>
            <ImageUpload
              folder="navbar"
              value={data.darkImageUrl}
              onChange={(url) => setData((p) => ({ ...p, darkImageUrl: url }))}
              allowedTypes={[
                "image/png",
                "image/jpeg",
                "image/webp",
                "image/svg+xml",
              ]}
            />
          </div>
        </div>

        {/* Dynamic Section Ordering */}
        <div className="border-t border-border/40 pt-4 space-y-3">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
            Landing Section Ordering (Drag to Reorder)
          </label>
          <p className="text-xs text-muted-foreground">
            Navbar is fixed at the top and Footer is fixed at the bottom.
            Reorder the rest below:
          </p>

          <div className="space-y-2 mt-2">
            {sectionOrder.map((sectionId) => (
              <div
                key={sectionId}
                draggable
                onDragStart={() => handleDragStart(sectionId)}
                onDragOver={(e) => handleDragOver(e, sectionId)}
                onDragEnd={handleDragEnd}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-lg border border-border bg-muted/30 cursor-grab active:cursor-grabbing transition-all",
                  draggedSection === sectionId
                    ? "opacity-45 scale-[0.98] border-violet-500 bg-violet-500/5"
                    : "hover:bg-muted/50",
                )}
              >
                <GripVertical className="w-4 h-4 text-muted-foreground/50 shrink-0" />
                <span className="text-sm font-medium text-foreground">
                  {sectionNames[sectionId] || sectionId}
                </span>
                <span className="ml-auto text-[10px] font-mono text-muted-foreground bg-muted border border-border/50 px-2 py-0.5 rounded uppercase tracking-wider">
                  #{sectionId}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Editable public menu */}
        <div className="border-t border-border/40 pt-4 space-y-3">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
            Navbar Menu Links (Drag to Reorder)
          </label>
          <p className="text-xs text-muted-foreground">
            Atur label, tujuan, dan urutan menu yang tampil di navbar publik.
            Gunakan `#about` untuk anchor section atau `/blog` untuk halaman.
          </p>

          <div className="space-y-2 mt-2">
            {navLinks.map((link, index) => (
              <div
                key={`${link.href}-${index}`}
                draggable
                onDragStart={() => setDraggedSection(`nav-${index}`)}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (draggedSection?.startsWith("nav-")) {
                    handleNavDrag(Number(draggedSection.slice(4)), index);
                  }
                }}
                onDragEnd={handleDragEnd}
                className="grid grid-cols-[auto_1fr_1fr_auto_auto] items-center gap-2 p-2 rounded-lg border border-border bg-muted/30 cursor-grab active:cursor-grabbing"
              >
                <GripVertical className="w-4 h-4 text-muted-foreground/50 shrink-0" />
                <Input
                  value={link.label}
                  onChange={(e) => updateNavLink(index, { label: e.target.value })}
                  placeholder="Label"
                  aria-label="Menu label"
                  className="bg-background/60 border-border focus-visible:ring-violet-500"
                />
                <Input
                  value={link.href}
                  onChange={(e) => updateNavLink(index, { href: e.target.value })}
                  placeholder="#about atau /blog"
                  aria-label="Menu URL"
                  className="bg-background/60 border-border focus-visible:ring-violet-500"
                />
                <button
                  type="button"
                  onClick={() => updateNavLink(index, { visible: link.visible === false })}
                  className="text-[10px] font-mono px-2 py-1 rounded border border-border text-muted-foreground hover:text-foreground cursor-pointer"
                  aria-label={`Toggle ${link.label} visibility`}
                >
                  {link.visible === false ? "Sembunyi" : "Tampil"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setNavLinks((prev) => prev.filter((_, i) => i !== index))
                  }
                  className="text-[10px] font-mono px-2 py-1 rounded border border-border text-muted-foreground hover:text-destructive cursor-pointer"
                  aria-label={`Remove ${link.label}`}
                >
                  ✕
                </button>
              </div>
            ))}

            <Button
              type="button"
              variant="outline"
              onClick={() =>
                setNavLinks((prev) => [
                  ...prev,
                  { label: "Menu Baru", href: "/", type: "page", visible: true },
                ])
              }
              className="border-border text-xs font-mono font-bold hover:bg-muted cursor-pointer mt-2"
            >
              + TAMBAH MENU
            </Button>
          </div>
        </div>

        {toast && (
          <div
            className={`p-3 rounded-md text-sm border ${
              toast.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                : "bg-destructive/10 border-destructive/30 text-destructive"
            }`}
          >
            {toast.msg}
          </div>
        )}

        <Button
          type="submit"
          disabled={saving}
          className="px-6 py-2 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-md shadow-sm hover:translate-y-[-1px] transition-all cursor-pointer w-full sm:w-auto"
        >
          {saving ? "Saving…" : "Save Navbar & Layout"}
        </Button>
      </form>
    </div>
  );
}
