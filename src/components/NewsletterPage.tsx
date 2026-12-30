"use client";

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { ChevronDown, SlidersHorizontal, Heart, Eye, ChevronRight } from 'lucide-react';
import { getNewsletters } from '../lib/db';
import SiteImage from "./ui/SiteImage";


const TABS = ['Discover', 'Technology', 'Design', 'Research', 'Engineering', 'Development', 'Events'];

export default function NewsletterPage() {
  const [activeTab, setActiveTab] = useState('Discover');
  const [newsletters, setNewsletters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);



  useEffect(() => {
    getNewsletters(true).then((data) => {
      setNewsletters(data || []);
      setLoading(false);
    });
  }, []);

  // Filter based on tab
  const displayNewsletters = activeTab === 'Discover' 
    ? newsletters 
    : newsletters.filter(n => n.tag === activeTab);

  return (
    <section className="relative min-h-screen py-16 px-4 sm:px-8 md:px-12 lg:px-20 bg-black overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-purple-600/10 blur-[160px]" />
        <div className="absolute bottom-[20%] left-[-8%] w-[400px] h-[400px] rounded-full bg-violet-500/8 blur-[130px]" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="font-funnel font-bold text-5xl sm:text-6xl text-white tracking-tight mb-4">
            Newsletter
          </h1>
          <p className="text-gray-400 text-lg font-sans mb-6">
            Inspirational stories and updates for our community
          </p>
        </motion.div>

        {/* Filter Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col md:flex-row items-center justify-center mb-20"
        >
          <div className="flex items-center gap-4 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
            {/* Tabs */}
            <div className="flex items-center gap-2">
              {TABS.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 shrink-0 ${
                    activeTab === tab 
                      ? 'bg-iris-purple text-white shadow-[0_4px_14px_rgba(144,97,249,0.3)]' 
                      : 'text-gray-400 hover:text-white hover:bg-zinc-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Grid of Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {displayNewsletters.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + idx * 0.05 }}
            >
              <Link
                href={`/newsletter/${item.id}`}
                className="group flex flex-col aspect-square bg-zinc-950 rounded-3xl overflow-hidden border border-white/5 hover:border-iris-purple/30 transition-all hover:shadow-[0_8px_30px_rgba(144,97,249,0.15)] relative"
              >
                {/* Card Image */}
                <div className="h-[45%] shrink-0 overflow-hidden relative bg-zinc-900">
                  <SiteImage sizes="(min-width: 768px) 50vw, 100vw"
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent pointer-events-none z-10" />
                </div>

                {/* Card Content */}
                <div className="p-8 sm:p-10 flex flex-col flex-grow justify-between relative z-20 -mt-6">
                  <div>
                    <p className="text-iris-purple text-[11px] font-semibold uppercase tracking-widest mb-3 font-sans">
                      {item.tag}
                    </p>
                    <h3 className="font-funnel font-bold text-2xl sm:text-3xl text-white tracking-tight leading-tight mb-4 group-hover:text-iris-purple transition-colors">
                      {item.title}
                    </h3>
                  </div>

                  {/* Card Footer */}
                  <div className="mt-8 flex items-center justify-between border-t border-white/5 pt-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-zinc-800 border border-white/10 flex items-center justify-center text-sm font-bold text-white overflow-hidden shadow-inner">
                        {item.author.split(' ').map(n => n[0]).join('')}
                      </div>
                      <span className="text-white text-sm font-medium">{item.author}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 bg-zinc-900 border border-white/10 text-white px-5 py-2.5 rounded-xl text-xs font-medium transition-all group-hover:bg-zinc-800">
                      Read
                      <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {displayNewsletters.length === 0 && (
          <div className="text-center text-gray-500 py-20">
            No newsletters found for this category.
          </div>
        )}

      </div>
    </section>
  );
}
