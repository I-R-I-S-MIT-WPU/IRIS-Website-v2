"use client";

import { useState } from "react";
import { motion } from "motion/react";
import Link from "next/link";
import { ArrowRight, Clock, Search } from "lucide-react";
import type { BlogSummary } from "../lib/blogs";
import { BATCH, useLazyList } from "../lib/useLazyList";
import SiteImage from "./ui/SiteImage";

export default function BlogsPage({ blogs }: { blogs: BlogSummary[] }) {
  const [query, setQuery] = useState("");

  const filtered = blogs.filter(
    (b) =>
      b.title.toLowerCase().includes(query.toLowerCase()) ||
      (b.tag || "").toLowerCase().includes(query.toLowerCase()) ||
      b.author.toLowerCase().includes(query.toLowerCase()),
  );

  const featured = blogs[0];
  const rest = query ? filtered : filtered.slice(1);
  const { visible, hasMore, sentinelRef } = useLazyList(rest);

  return (
    <section className='[overflow-anchor:none] relative min-h-screen py-28 px-4 sm:px-8 md:px-12 lg:px-20 bg-black overflow-hidden'>
      {/* Ambient */}
      <div className='absolute inset-0 pointer-events-none'>
        <div className='absolute top-[15%] right-[-10%] w-[500px] h-[500px] rounded-full bg-purple-600/10 blur-[160px]' />
        <div className='absolute bottom-[15%] left-[-8%] w-[400px] h-[400px] rounded-full bg-violet-500/8 blur-[130px]' />
      </div>

      <div className='max-w-6xl mx-auto relative z-10'>
        {/* Header + Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className='mb-12'>
          <p className='text-iris-purple text-xs font-semibold uppercase tracking-widest mb-3 font-sans'>
            Research & Writing
          </p>
          <h1 className='font-funnel font-bold text-6xl sm:text-7xl md:text-8xl text-white tracking-tight mb-8'>
            Blog
          </h1>

          {/* Search */}
          <div className='relative max-w-md'>
            <Search className='absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500' />
            <input
              type='text'
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search posts by title, tag, or author...'
              className='w-full bg-zinc-900 border border-white/10 focus:border-iris-purple/50 rounded-xl pl-11 pr-4 py-3 text-white text-sm placeholder-gray-500 outline-none transition-colors'
            />
          </div>
        </motion.div>

        {/* Featured - only show when not searching */}
        {!query && featured && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className='mb-12'>
            <p className='text-xs text-gray-500 uppercase tracking-widest font-semibold mb-4'>
              Featured
            </p>
            <Link
              href={`/blog/${featured.id}`}
              prefetch={false}
              className='group block rounded-2xl overflow-hidden border border-white/5 hover:border-iris-purple/20 transition-all'>
              <div className='flex flex-col lg:flex-row'>
                <div className='lg:w-1/2 h-[240px] lg:h-[360px] overflow-hidden'>
                  <SiteImage sizes="(min-width: 1024px) 550px, 100vw" eager
                    src={featured.image}
                    alt={featured.title}
                    className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-500'
                  />
                </div>
                <div className='lg:w-1/2 p-8 sm:p-10 flex flex-col justify-center bg-zinc-950'>
                  <div className='flex items-center gap-3 mb-4'>
                    <span className='text-xs font-semibold text-iris-purple uppercase tracking-widest bg-iris-purple/10 px-2.5 py-1 rounded-lg'>
                      {featured.tag}
                    </span>
                    <span className='text-zinc-500 text-xs'>
                      {featured.date}
                    </span>
                  </div>
                  <h2 className='font-funnel font-bold text-3xl sm:text-4xl text-white mb-4 leading-tight group-hover:text-iris-purple transition-colors'>
                    {featured.title}
                  </h2>
                  <p className='text-gray-400 text-sm leading-relaxed mb-6 line-clamp-3'>
                    {featured.excerpt}
                  </p>
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-3'>
                      <div className='w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-white'>
                        {featured.author
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </div>
                      <div>
                        <p className='text-white text-sm font-medium'>
                          {featured.author}
                        </p>
                        <div className='flex items-center gap-1.5 text-xs text-gray-500'>
                          <Clock className='w-3 h-3' />
                          <span>
                            {featured.readTime}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className='flex items-center gap-1 text-sm font-medium text-iris-purple group-hover:gap-2 transition-all'>
                      Read <ArrowRight className='w-4 h-4' />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        )}

        {/* Grid */}
        {!query && (
          <p className='text-xs text-gray-500 uppercase tracking-widest font-semibold mb-5'>
            All Posts
          </p>
        )}
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
          {visible.map((blog, idx) => (
            <motion.div
              key={blog.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + (idx % BATCH) * 0.04 }}>
              <Link
                href={`/blog/${blog.id}`}
                prefetch={false}
                className='group flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-zinc-900 transition-colors hover:border-iris-purple/40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-iris-purple'>
                {/* Covers are 16:9 graphics with text in them, so the frame matches to avoid cropping */}
                <div className='aspect-video overflow-hidden bg-zinc-800'>
                  <SiteImage
                    sizes='(min-width: 1024px) 375px, (min-width: 640px) 50vw, 100vw'
                    src={blog.image}
                    alt=''
                    className='h-full w-full object-cover transition-transform duration-500 group-hover:scale-105'
                  />
                </div>
                <div className='flex flex-grow flex-col p-6'>
                  <div className='flex items-center gap-2'>
                    <span className='text-[11px] font-semibold text-iris-purple uppercase tracking-widest'>
                      {blog.tag}
                    </span>
                    <span className='text-zinc-600 text-xs'>•</span>
                    <span className='text-gray-400 text-xs'>{blog.date}</span>
                  </div>
                  {/* Always two lines tall, so excerpts line up across cards */}
                  <h3 className='mt-2 mb-3 min-h-[2lh] font-sans text-lg font-semibold leading-snug text-white line-clamp-2 transition-colors group-hover:text-iris-purple'>
                    {blog.title}
                  </h3>
                  <p className='mb-6 text-sm leading-relaxed text-gray-400 line-clamp-3'>
                    {blog.excerpt}
                  </p>
                  <div className='mt-auto flex items-center justify-between gap-4 border-t border-white/10 pt-4'>
                    <div className='min-w-0 text-xs'>
                      <p className='truncate font-medium text-white' title={blog.author}>
                        {blog.author}
                      </p>
                      <p className='mt-0.5 text-gray-400'>{blog.readTime}</p>
                    </div>
                    <span className='flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-medium text-iris-purple transition-colors group-hover:text-white'>
                      Read More
                      <ArrowRight className='h-3.5 w-3.5 transition-transform group-hover:translate-x-1' />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {hasMore && (
          <div ref={sentinelRef} className='py-10 text-center text-gray-500 text-sm'>
            Loading more posts...
          </div>
        )}

        {query && rest.length === 0 && (
          <p className='text-gray-500 text-sm text-center mt-12'>
            No posts found matching "{query}"
          </p>
        )}
      </div>
    </section>
  );
}
