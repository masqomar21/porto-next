import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import connectDB from "@/lib/mongodb";
import Faq from "@/models/Faq";
import { DEFAULT_FAQ } from "@/lib/faq";

export const dynamic = "force-dynamic";

async function requireAuth() {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}

export async function GET() {
  const authErr = await requireAuth();
  if (authErr) return authErr;
  await connectDB();
  let faq = await Faq.findOne({}).lean();
  if (!faq) {
    faq = (await Faq.create({ ...DEFAULT_FAQ, items: DEFAULT_FAQ.items })).toObject();
  }
  return NextResponse.json(faq);
}

export async function PATCH(req: NextRequest) {
  const authErr = await requireAuth();
  if (authErr) return authErr;
  await connectDB();
  const body = await req.json();
  const faq = await Faq.findOneAndUpdate({}, body, { new: true, upsert: true });
  return NextResponse.json(faq);
}
