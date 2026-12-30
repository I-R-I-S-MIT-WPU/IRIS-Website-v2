import BlogsPage from "@/src/components/BlogsPage";
import { getBlogList } from "@/src/lib/blogs";

export const revalidate = 60;

export default async function Page() {
  return <BlogsPage blogs={await getBlogList()} />;
}
