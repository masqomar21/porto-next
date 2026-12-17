"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { GripVertical } from "lucide-react";
import { DEFAULT_FAQ, type FaqContent, type FaqItem } from "@/lib/faq";
import { cn } from "@/lib/utils";

export default function FaqAdminPage() {
  const [data, setData] = useState<FaqContent>(DEFAULT_FAQ);
  const [dragged, setDragged] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  useEffect(() => {
    fetch("/api/admin/faq", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) =>
        setData({
          eyebrow: d.eyebrow || DEFAULT_FAQ.eyebrow,
          heading: d.heading || DEFAULT_FAQ.heading,
          description: d.description || DEFAULT_FAQ.description,
          items: Array.isArray(d.items) && d.items.length ? d.items : DEFAULT_FAQ.items,
        })
      )
      .catch(() => setToast({ type: "error", msg: "Gagal memuat FAQ." }));
  }, []);

  const updateItem = (i: number, patch: Partial<FaqItem>) =>
    setData((p) => ({
      ...p,
      items: p.items.map((item, idx) => (idx === i ? { ...item, ...patch } : item)),
    }));

  const move = (from: number, to: number) => {
    if (from === to || from < 0 || to < 0) return;
    setData((p) => {
      const items = [...p.items];
      const [item] = items.splice(from, 1);
      items.splice(to, 0, item);
      return { ...p, items };
    });
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/faq", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      setToast({
        type: res.ok ? "success" : "error",
        msg: res.ok ? "FAQ berhasil disimpan!" : "Gagal menyimpan FAQ.",
      });
    } catch {
      setToast({ type: "error", msg: "Network error." });
    } finally {
      setSaving(false);
      setTimeout(() => setToast(null), 3000);
    }
  };

  return (
    <div className="space-y-6 w-full animate-in fade-in duration-300">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">FAQ Section</h1>
        <p className="text-muted-foreground text-xs font-mono mt-1 uppercase tracking-wider">
          Kelola judul dan daftar tanya-jawab di homepage
        </p>
      </div>

      <form onSubmit={save} className="space-y-6 bg-card border border-border p-6 rounded-md shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="faq-eyebrow" className="text-[11px] font-mono font-bold text-muted-foreground uppercase tracking-widest block mb-1">EYBROW</label>
            <Input id="faq-eyebrow" value={data.eyebrow} onChange={(e) => setData((p) => ({ ...p, eyebrow: e.target.value }))} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="faq-heading" className="text-[11px] font-mono font-bold text-muted-foreground uppercase tracking-widest block mb-1">HEADING</label>
            <Input id="faq-heading" value={data.heading} onChange={(e) => setData((p) => ({ ...p, heading: e.target.value }))} />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="faq-description" className="text-[11px] font-mono font-bold text-muted-foreground uppercase tracking-widest block mb-1">DESCRIPTION</label>
          <Textarea id="faq-description" value={data.description} onChange={(e) => setData((p) => ({ ...p, description: e.target.value }))} rows={3} />
        </div>

        <div className="space-y-3 border-t border-border/40 pt-4">
          <label className="text-[11px] font-mono font-bold text-muted-foreground uppercase tracking-widest block">QUESTIONS (DRAG TO REORDER)</label>
          {data.items.map((item, i) => (
            <div
              key={i}
              draggable
              onDragStart={() => setDragged(i)}
              onDragOver={(e) => { e.preventDefault(); if (dragged !== null) move(dragged, i); }}
              onDragEnd={() => setDragged(null)}
              className={cn("space-y-2 p-4 rounded-lg border border-border bg-muted/30 cursor-grab active:cursor-grabbing", dragged === i && "opacity-50")}
            >
              <div className="flex items-center gap-2">
                <GripVertical className="w-4 h-4 text-muted-foreground/50 shrink-0" />
                <Input value={item.question} onChange={(e) => updateItem(i, { question: e.target.value })} placeholder="Question" aria-label="Question" className="bg-background/60 border-border" />
                <Button type="button" variant="outline" onClick={() => setData((p) => ({ ...p, items: p.items.filter((_, idx) => idx !== i) }))} aria-label="Remove question" className="h-10 px-3 border-border text-xs">✕</Button>
              </div>
              <Textarea value={item.answer} onChange={(e) => updateItem(i, { answer: e.target.value })} placeholder="Answer" aria-label="Answer" rows={4} className="bg-background/60 border-border" />
            </div>
          ))}
          <Button type="button" variant="outline" onClick={() => setData((p) => ({ ...p, items: [...p.items, { question: "", answer: "" }] }))} className="border-border text-xs font-mono font-bold hover:bg-muted cursor-pointer">
            + TAMBAH PERTANYAAN
          </Button>
        </div>

        {toast && (
          <div className={`p-3 rounded-none font-mono text-xs border ${toast.type === "success" ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" : "bg-destructive/10 border-destructive/30 text-destructive"}`}>
            {toast.msg}
          </div>
        )}

        <Button type="submit" disabled={saving} className="bg-foreground text-background text-xs font-mono font-bold hover:opacity-90 transition-opacity cursor-pointer rounded-none px-6">
          {saving ? "SAVING..." : "SAVE FAQ"}
        </Button>
      </form>
    </div>
  );
}
