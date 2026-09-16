import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { getNewsletters } from '../lib/db';

export default function NewsletterCard() {
  const [newsletter, setNewsletter] = useState<any>(null);

  useEffect(() => {
    getNewsletters(true).then((data) => {
      if (data && data.length > 0) {
        setNewsletter(data[0]);
      }
    });
  }, []);

  if (!newsletter) return null;

  return (
    <section className="py-10 bg-black relative z-10">
      <div className="w-full">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col bg-[#ffffff] py-16 sm:py-20 px-4 sm:px-8 md:px-12 lg:px-20 border-y-2 border-x-0 border-iris-purple/50 shadow-[0_8px_30px_rgba(144,97,249,0.15)]"
        >
          {/* Box Heading */}
          <div className="w-full mb-12 border-b border-black/10 pb-6">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-funnel font-bold text-black tracking-tight">
              Our Newsletters
            </h1>
          </div>

          <div className="flex flex-col lg:flex-row items-stretch justify-between gap-8 lg:gap-16 w-full">
            {/* Left Content */}
            <div className="lg:w-7/12 flex flex-col items-start">
              <div className="flex flex-col">
                {/* Title */}
                <h2 className="font-serif font-medium text-3xl sm:text-4xl md:text-5xl text-black tracking-tight leading-[1.1] mb-4">
                  {newsletter.title}
                </h2>
                
                {/* Excerpt */}
                {newsletter.excerpt && (
                  <p className="text-gray-600 text-base leading-relaxed font-sans mb-8">
                    {newsletter.excerpt}
                  </p>
                )}

                {/* Author Info */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-zinc-800 border border-black/10 flex items-center justify-center text-sm font-bold text-white shrink-0">
                    {newsletter.author ? newsletter.author.split(' ').map((n: string) => n[0]).join('') : 'A'}
                  </div>
                  <div className="text-sm font-sans">
                    <span className="text-black font-medium">{newsletter.author || 'IRIS Author'}</span>
                    <span className="text-gray-400 mx-2">|</span>
                    <span className="text-gray-500">{newsletter.date || 'Recently'}</span>
                  </div>
                </div>
              </div>

              <Link 
                to={`/newsletter/${newsletter.id}`} 
                className="group flex items-center gap-2 bg-black hover:bg-zinc-900 border border-iris-purple text-white px-6 py-3 rounded-[7px] text-sm font-medium transition-all shadow-[0_4px_14px_rgba(144,97,249,0.15)] hover:shadow-[0_4px_20px_rgba(144,97,249,0.3)] mt-auto"
              >
                Start Reading
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

          {/* Right Image */}
          <div className="lg:w-[48%] w-full -ml-[60px]">
            <div className="rounded-2xl overflow-hidden aspect-[16/9] border border-white/10 shadow-2xl">
              <img 
                src={newsletter.image || "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=80"} 
                alt="Newsletter cover" 
                className="w-full h-full object-cover"
              />
            </div>
          </div>
            </div>
        </motion.div>
      </div>
    </section>
  );
}
