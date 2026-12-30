import { BLOGS, type BlogPost } from "../data/blogs";
import { getBlogById, getBlogs } from "./db";

export type BlogSummary = Omit<BlogPost, "content">;

const toSummary = (b: any): BlogSummary => ({
  id: b.id,
  title: b.title,
  excerpt: b.excerpt,
  author: b.author,
  tag: b.tag,
  image: b.image,
  date: b.date,
  readTime: b.readTime ?? b.read_time,
});

// Every visible post without its body; falls back to the hardcoded posts if the DB is empty or down.
export async function getBlogList(): Promise<BlogSummary[]> {
  const rows = await getBlogs(true).catch((error) => {
    console.error("Failed to load blogs:", error);
    return [];
  });
  return (rows?.length ? rows : BLOGS).map(toSummary);
}

export async function getBlogPost(id: string): Promise<BlogPost | null> {
  const local = BLOGS.find((b) => b.id === id);
  if (local) return local;
  try {
    const row = await getBlogById(id);
    return { ...toSummary(row), content: row.content };
  } catch (error: any) {
    // PGRST116: no such row. 22P02: id is not a uuid.
    if (error?.code === "PGRST116" || error?.code === "22P02") return null;
    throw error;
  }
}
