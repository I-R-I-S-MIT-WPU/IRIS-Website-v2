import ResearchPage from "@/src/components/ResearchPage";
import { getBlogList } from "@/src/lib/blogs";

export const revalidate = 60;

export default async function Page() {
  return <ResearchPage blogs={await getBlogList()} />;
}
