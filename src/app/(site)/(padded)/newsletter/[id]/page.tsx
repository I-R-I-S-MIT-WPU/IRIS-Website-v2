"use client";

import dynamic from "next/dynamic";

// pdf.js needs browser globals (DOMMatrix) as soon as it is imported
const NewsletterDetail = dynamic(
  () => import("@/src/components/NewsletterDetail"),
  { ssr: false },
);

export default function Page() {
  return <NewsletterDetail />;
}
