"use client";

import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ScrollableTabsProps {
  tabs: string[];
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function ScrollableTabs({ tabs, activeTab, onTabChange }: ScrollableTabsProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showLeftScroll, setShowLeftScroll] = useState(false);
  const [showRightScroll, setShowRightScroll] = useState(true);

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setShowLeftScroll(scrollLeft > 0);
      setShowRightScroll(scrollLeft < scrollWidth - clientWidth - 5);
    }
  };

  useEffect(() => {
    handleScroll();
    window.addEventListener('resize', handleScroll);
    return () => window.removeEventListener('resize', handleScroll);
  }, [tabs]);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 200;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="relative w-full max-w-5xl mx-auto mb-10 flex items-center group">
      {/* Left Fade & Button */}
      <div 
        className={`absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-black to-transparent z-10 flex items-center transition-opacity duration-300 ${
          showLeftScroll ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <button
          onClick={() => scroll('left')}
          className="ml-2 w-8 h-8 rounded-full bg-zinc-900 border border-white/10 text-white flex items-center justify-center hover:bg-zinc-800 transition-colors shadow-lg"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Container */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex items-center gap-2 overflow-x-auto hide-scrollbar w-full px-4 scroll-smooth"
      >
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => onTabChange(tab)}
            className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 shrink-0 ${
              activeTab === tab
                ? 'bg-iris-purple text-white shadow-[0_4px_14px_rgba(144,97,249,0.3)]'
                : 'bg-zinc-900/50 text-gray-400 hover:text-white hover:bg-zinc-800 border border-white/5'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Right Fade & Button */}
      <div 
        className={`absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-black to-transparent z-10 flex items-center justify-end transition-opacity duration-300 ${
          showRightScroll ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <button
          onClick={() => scroll('right')}
          className="mr-2 w-8 h-8 rounded-full bg-zinc-900 border border-white/10 text-white flex items-center justify-center hover:bg-zinc-800 transition-colors shadow-lg"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
