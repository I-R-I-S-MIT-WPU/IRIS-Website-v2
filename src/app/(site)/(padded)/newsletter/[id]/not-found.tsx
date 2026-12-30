import Link from "next/link";

export default function NewsletterNotFound() {
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center">
      <h1 className="text-white text-3xl font-bold mb-4">Newsletter Not Found</h1>
      <Link href="/newsletter" className="text-iris-purple hover:text-white transition-colors">
        Return to Newsletters
      </Link>
    </div>
  );
}
