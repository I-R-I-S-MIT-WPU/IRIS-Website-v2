import Hero from "@/src/components/Hero";
import AboutUs from "@/src/components/AboutUs";
import WritersHub from "@/src/components/WritersHub";
import NewsletterCard from "@/src/components/NewsletterCard";
import Projects from "@/src/components/Projects";
import Events from "@/src/components/Events";
import FindUs from "@/src/components/FindUs";
import JoinUs from "@/src/components/JoinUs";
import {
  getBlogs,
  getEvents,
  getGallery,
  getNewsletters,
  getProjects,
} from "@/src/lib/db";

export const revalidate = 60;

// A section whose query fails shows its placeholder content instead
const orNull = (query: Promise<any[] | null>) =>
  query.catch((error) => {
    console.error("Failed to load home page data:", error);
    return null;
  });

export default async function HomePage() {
  const [gallery, blogs, newsletters, projects, events] = await Promise.all([
    orNull(getGallery(true)),
    orNull(getBlogs(true)),
    orNull(getNewsletters(true)),
    orNull(getProjects(true)),
    orNull(getEvents(true)),
  ]);

  return (
    <>
      {/* Robot scene and the wasm its runtime needs; the wasm version follows @splinetool/runtime */}
      <link
        rel="preload"
        href="https://prod.spline.design/EQThF8nDrvGZcz3o/scene.splinecode"
        as="fetch"
        crossOrigin="anonymous"
        media="(min-width: 768px)"
      />
      <link
        rel="preload"
        href="https://unpkg.com/@splinetool/modelling-wasm@1.12.98/build/process.wasm"
        as="fetch"
        crossOrigin="anonymous"
        media="(min-width: 768px)"
      />
      <Hero />
      <AboutUs gallery={gallery} />
      <WritersHub rows={blogs} />
      <NewsletterCard newsletter={newsletters?.[0]} />
      <Projects rows={projects} />
      <Events rows={events} />
      <FindUs />
      <JoinUs />
    </>
  );
}
