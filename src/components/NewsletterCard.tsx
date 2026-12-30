"use client";

import { motion } from 'motion/react';
import Link from 'next/link';
import { ArrowRight, ChevronRight } from 'lucide-react';
import SiteImage from "./ui/SiteImage";

export default function NewsletterCard({ newsletter }: { newsletter: any }) {
  if (!newsletter) return null;
  const href = `/newsletter/${newsletter.id}`;

  return (
    <section id="newsletter" className="relative z-10 bg-white px-4 py-20 text-black sm:px-8 sm:py-24 md:px-12 lg:px-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mx-auto max-w-7xl"
      >
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4 border-b border-black/10 pb-6">
          <h2 className="font-funnel text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            Our Newsletters
          </h2>
          <Link href="/newsletter" className="group flex items-center gap-1.5 text-sm font-medium text-violet-700 hover:text-black transition-colors">
            All issues
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid items-center gap-10 md:grid-cols-[1fr_minmax(0,340px)] md:gap-16">
          <div className="order-2 md:order-1">
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-violet-700">Latest issue</p>
            <h3 className="mb-5 text-balance font-serif text-3xl font-medium leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl">
              {newsletter.title}
            </h3>
            {newsletter.excerpt && (
              <p className="mb-6 max-w-xl leading-relaxed text-gray-700">{newsletter.excerpt}</p>
            )}
            <p className="mb-8 max-w-xl text-sm leading-relaxed text-gray-600">
              {newsletter.date && <span className="font-medium text-black">{newsletter.date}</span>}
              {newsletter.date && newsletter.author && ' · '}
              {newsletter.author && `By ${newsletter.author}`}
            </p>
            <Link
              href={href}
              className="group inline-flex items-center gap-2 rounded-xl bg-black px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
            >
              Start Reading
              <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {newsletter.image && (
            <Link href={href} tabIndex={-1} aria-hidden className="group order-1 mx-auto w-full max-w-[260px] md:order-2 md:max-w-none">
              <SiteImage
                sizes="340px"
                src={newsletter.image}
                alt=""
                className="aspect-[3/4] w-full rounded-lg object-contain drop-shadow-[0_18px_30px_rgba(0,0,0,0.22)] transition-transform duration-500 group-hover:-translate-y-1.5"
              />
            </Link>
          )}
        </div>
      </motion.div>
    </section>
  );
}
