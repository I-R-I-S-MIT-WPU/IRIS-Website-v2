"use client";

import { useState } from 'react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import SiteImage from "./ui/SiteImage";

const ALL = 'All';

// Tags are typed into the dashboard as "Technology, Research"
const tagsOf = (newsletter: any): string[] =>
  (newsletter.tag || '').split(',').map((t: string) => t.trim()).filter(Boolean);

export default function NewsletterPage({ newsletters }: { newsletters: any[] }) {
  const [activeTab, setActiveTab] = useState(ALL);

  const tabs = [ALL, ...new Set(newsletters.flatMap(tagsOf))];
  const shown = activeTab === ALL ? newsletters : newsletters.filter(n => tagsOf(n).includes(activeTab));

  return (
    <section className="relative min-h-screen overflow-hidden bg-black px-4 py-16 sm:px-8 md:px-12 lg:px-20">
      {/* Ambient background glows */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-[10%] right-[-10%] h-[500px] w-[500px] rounded-full bg-purple-600/10 blur-[160px]" />
        <div className="absolute bottom-[20%] left-[-8%] h-[400px] w-[400px] rounded-full bg-violet-500/8 blur-[130px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <h1 className="mb-4 font-funnel text-6xl font-bold tracking-tight text-white sm:text-7xl md:text-8xl">
            Newsletter
          </h1>
          <p className="text-lg text-gray-400">Inspirational stories and updates for our community</p>
        </motion.div>

        {/* A filter is only useful with more than one issue */}
        {newsletters.length > 1 && (
          <div className="mb-10 flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                aria-pressed={activeTab === tab}
                onClick={() => setActiveTab(tab)}
                className={`cursor-pointer rounded-full border px-5 py-2.5 text-sm font-medium transition-colors ${
                  activeTab === tab
                    ? 'border-iris-purple bg-iris-purple text-white'
                    : 'border-white/10 text-gray-300 hover:border-white/30 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          {shown.map((item, idx) => {
            const isLead = idx === 0;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + Math.min(idx, 6) * 0.05 }}
                className={isLead ? 'md:col-span-2' : ''}
              >
                <Link
                  href={`/newsletter/${item.id}`}
                  className={`group flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-zinc-900 transition-colors hover:border-iris-purple/40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-iris-purple ${
                    isLead ? 'md:flex-row' : 'sm:flex-row'
                  }`}
                >
                  {/* Covers are portrait pages, shown whole */}
                  <div className={`flex shrink-0 items-center justify-center bg-zinc-800 p-6 ${isLead ? 'md:w-[42%] md:p-10' : 'sm:w-44 sm:p-4'}`}>
                    {item.image ? (
                      <SiteImage
                        sizes={isLead ? '320px' : '220px'}
                        eager={isLead}
                        src={item.image}
                        alt=""
                        className={`aspect-[3/4] w-full object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.5)] transition-transform duration-500 group-hover:-translate-y-1 ${
                          isLead ? 'max-w-[320px]' : 'max-w-[220px]'
                        }`}
                      />
                    ) : (
                      <span aria-hidden className="py-10 text-center font-masthead text-4xl leading-tight text-white/70">
                        Iris Times
                      </span>
                    )}
                  </div>

                  <div className={`flex flex-grow flex-col p-6 ${isLead ? 'md:justify-center md:p-12' : ''}`}>
                    <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-iris-purple">
                      {tagsOf(item).join(' · ')}
                    </p>
                    <h2 className={`mb-4 text-balance font-funnel font-bold leading-tight tracking-tight text-white transition-colors group-hover:text-iris-purple ${
                      isLead ? 'text-3xl sm:text-4xl lg:text-5xl' : 'text-2xl'
                    }`}>
                      {item.title}
                    </h2>
                    {item.excerpt && (
                      <p className={`mb-6 leading-relaxed text-gray-400 ${isLead ? '' : 'line-clamp-3 text-sm'}`}>{item.excerpt}</p>
                    )}
                    <div className={isLead ? '' : 'mt-auto'}>
                      <p className="mb-1 text-sm text-gray-300">{item.date}</p>
                      <p className={`mb-6 text-sm leading-relaxed text-gray-400 ${isLead ? '' : 'line-clamp-2'}`}>
                        {item.author && `By ${item.author}`}
                      </p>
                      <span className="flex items-center gap-1.5 text-sm font-medium text-iris-purple transition-colors group-hover:text-white">
                        Read this issue
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {newsletters.length === 0 && (
          <p className="py-20 text-center text-gray-400">The first issue is on its way. Check back soon.</p>
        )}
      </div>
    </section>
  );
}
