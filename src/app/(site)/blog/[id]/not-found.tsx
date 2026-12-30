import Link from "next/link";

export default function PostNotFound() {
  return (
    <section className='min-h-screen bg-black flex items-center justify-center'>
      <div className='text-center'>
        <h1 className='font-funnel font-bold text-4xl text-white mb-3'>
          Post not found
        </h1>
        <Link href='/blog' className='text-iris-purple text-sm hover:underline'>
          Back to all posts
        </Link>
      </div>
    </section>
  );
}
