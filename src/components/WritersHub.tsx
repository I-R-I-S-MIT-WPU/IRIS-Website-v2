"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import ScrollableTabs from './ui/ScrollableTabs';
import SiteImage from "./ui/SiteImage";

interface Blog {
  id: string;
  title: string;
  excerpt: string;
  author: string;
  tag: string;
  image: string;
}

const HARDCODED_BLOGS: Blog[] = [
    {
      id: 'autonomous-nav',
      title: 'Autonomous Navigation in Dense Urban Environments',
      excerpt: 'Exploring how SLAM-based systems handle real-time obstacle detection and path planning in crowded spaces using optical flow and LiDAR fusion.',
      author: 'Siddharth Roy',
      tag: 'Avionics',
      image: 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 'edge-ai',
      title: 'Edge AI: Running Inference on Microcontrollers',
      excerpt: 'How we deploy quantized neural networks on resource-constrained hardware for real-time decision making on STM32 and ESP32.',
      author: 'Vikram Mehta',
      tag: 'AI/ML',
      image: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?q=80&w=800&auto=format&fit=crop',
    },
    {
      id: 'swarm-comms',
      title: 'Decentralized Swarm Communication Protocols',
      excerpt: 'Building RF-consensus frameworks that allow drone swarms to coordinate without a central controller through emergent behavior.',
      author: 'Alex Rivera',
      tag: 'Robotics',
      image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=800&auto=format&fit=crop',
    },
  ];

const WRITERS_TABS = ['All', 'Avionics', 'AI/ML', 'Robotics', 'Hardware', 'Software', 'Design', 'Strategy'];

export default function WritersHub({ rows }: { rows: any[] | null }) {
  const [blogs] = useState<Blog[]>(() =>
    rows?.length ? rows.slice(0, 3).map(b => ({
      id: b.id,
      title: b.title,
      excerpt: b.excerpt,
      author: b.author,
      tag: b.tag,
      image: b.image,
    })) : HARDCODED_BLOGS,
  );
  const [activeTab, setActiveTab] = useState('All');

  const displayBlogs = activeTab === 'All' 
    ? blogs 
    : blogs.filter(blog => blog.tag === activeTab);

  return (
    <section id="writers-hub" className="relative py-28 px-4 sm:px-8 md:px-12 lg:px-20 bg-black overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[30%] left-[-8%] w-[450px] h-[450px] rounded-full bg-violet-600/8 blur-[140px]" />
        <div className="absolute bottom-[20%] right-[-5%] w-[350px] h-[350px] rounded-full bg-blue-600/6 blur-[120px]" />
      </div>
      <div className="max-w-7xl mx-auto relative z-10">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-14"
        >
          <p className="text-iris-purple text-xs font-semibold uppercase tracking-widest mb-4 font-sans">Research & Writing</p>
          <h2 className="font-funnel font-bold text-5xl sm:text-6xl md:text-7xl text-white tracking-tight">
            Writers Hub
          </h2>
        </motion.div>

        {/* Grid of consistent cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayBlogs.map((blog, idx) => (
            <motion.div
              key={blog.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
            >
              <Link
                href={`/blog/${blog.id}`}
                prefetch={false}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-zinc-900 transition-colors hover:border-iris-purple/40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-iris-purple"
              >
                {/* Covers are 16:9 graphics with text in them, so the frame matches to avoid cropping */}
                <div className="aspect-video overflow-hidden bg-zinc-800">
                  <SiteImage
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    src={blog.image}
                    alt=""
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="flex flex-grow flex-col p-6">
                  <span className="text-[11px] font-semibold text-iris-purple uppercase tracking-widest font-sans">{blog.tag}</span>
                  {/* Always two lines tall, so excerpts line up across cards */}
                  <h3 className="mt-2 mb-3 min-h-[2lh] font-sans text-lg font-semibold leading-snug text-white line-clamp-2 transition-colors group-hover:text-iris-purple">
                    {blog.title}
                  </h3>
                  <p className="mb-6 text-sm leading-relaxed text-gray-400 font-sans line-clamp-3">
                    {blog.excerpt}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-4 border-t border-white/10 pt-4">
                    <span className="min-w-0 truncate text-xs text-gray-400 font-sans" title={blog.author}>By {blog.author}</span>
                    <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-medium text-iris-purple transition-colors group-hover:text-white">
                      Read More
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
