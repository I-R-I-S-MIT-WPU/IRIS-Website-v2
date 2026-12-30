import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import NewsletterDetail from "@/src/components/NewsletterDetail";
import { getNewsletterById, isNotFoundError } from "@/src/lib/db";

type Props = { params: Promise<{ id: string }> };

// Each issue is built on its first visit, then served from cache and refreshed every minute
export const revalidate = 60;
export const generateStaticParams = () => [];

const getIssue = cache(async (id: string) => {
  try {
    return await getNewsletterById(id);
  } catch (error) {
    if (isNotFoundError(error)) return null;
    throw error;
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const newsletter = await getIssue((await params).id);
  if (!newsletter) return {};
  const title = `${newsletter.title.trim()} | IRIS MIT-WPU`;
  const description = newsletter.excerpt;
  const images = newsletter.image || "/logo.png";
  return {
    title,
    description,
    openGraph: { type: "article", title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function Page({ params }: Props) {
  const newsletter = await getIssue((await params).id);
  if (!newsletter) notFound();
  return <NewsletterDetail newsletter={newsletter} />;
}
