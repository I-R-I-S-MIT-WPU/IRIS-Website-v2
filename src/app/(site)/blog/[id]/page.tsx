import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import BlogPost from "@/src/components/BlogPost";
import { getBlogPost } from "@/src/lib/blogs";

type Props = { params: Promise<{ id: string }> };

// Each post is built on its first visit, then served from cache and refreshed every minute
export const revalidate = 60;
export const generateStaticParams = () => [];

const getPost = cache(getBlogPost);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const blog = await getPost((await params).id);
  if (!blog) return {};
  const title = `${blog.title} | IRIS MIT-WPU`;
  const description = blog.excerpt;
  const images = blog.image || "/logo.png";
  return {
    title,
    description,
    openGraph: { type: "article", title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function Page({ params }: Props) {
  const blog = await getPost((await params).id);
  if (!blog) notFound();
  return <BlogPost blog={blog} />;
}
