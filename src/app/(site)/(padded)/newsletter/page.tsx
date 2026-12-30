import NewsletterPage from "@/src/components/NewsletterPage";
import { getNewsletters } from "@/src/lib/db";

export const revalidate = 60;

export default async function Page() {
  return <NewsletterPage newsletters={await getNewsletters(true)} />;
}
