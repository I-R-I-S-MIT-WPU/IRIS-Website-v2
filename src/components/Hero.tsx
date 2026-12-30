"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ChevronRight } from "lucide-react";
import dynamic from "next/dynamic";
import ErrorBoundary from "./ui/ErrorBoundary";

// The robot is only shown from Tailwind's md breakpoint up
const DESKTOP = "(min-width: 768px)";

const loadSpline = () => import("@splinetool/react-spline");
const Spline = dynamic(loadSpline, { ssr: false });

// Start downloading as soon as this script runs instead of after the first render
if (typeof window !== "undefined" && window.matchMedia(DESKTOP).matches) {
  loadSpline().catch(() => {});
}

export default function Hero() {
  const [isDesktop, setIsDesktop] = useState(false);
  const [isRobotReady, setIsRobotReady] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(DESKTOP);
    const update = () => {
      if (media.matches) setIsDesktop(true);
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  // Two frames, so the scene has painted before the still fades out
  const handleRobotLoad = () =>
    requestAnimationFrame(() =>
      requestAnimationFrame(() => setIsRobotReady(true)),
    );

  return (
    <section
      id='hero'
      className='relative w-full min-h-screen bg-black flex flex-col justify-between overflow-hidden pt-36 pb-28 z-10'>
      {/* Background Glowing Spotlight Blobs - animated & scattered */}
      <div className='absolute inset-0 z-0 pointer-events-none overflow-hidden'>
        <motion.div
          animate={{ x: [0, 40, -30, 0], y: [0, -30, 20, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className='absolute top-[30%] left-[40%] w-[300px] sm:w-[500px] md:w-[700px] h-[300px] sm:h-[500px] md:h-[700px] rounded-full bg-iris-purple/25 blur-[120px] sm:blur-[160px]'
        />
        <motion.div
          animate={{ x: [0, -50, 30, 0], y: [0, 40, -20, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className='absolute top-[20%] left-[10%] w-[250px] sm:w-[400px] h-[250px] sm:h-[400px] rounded-full bg-violet-600/15 blur-[100px]'
        />
        <motion.div
          animate={{ x: [0, 30, -40, 0], y: [0, -50, 30, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className='absolute bottom-[15%] right-[5%] w-[250px] sm:w-[450px] h-[250px] sm:h-[450px] rounded-full bg-indigo-500/15 blur-[110px]'
        />
        <motion.div
          animate={{ x: [0, -20, 50, 0], y: [0, 30, -40, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className='absolute top-[55%] right-[25%] w-[200px] sm:w-[300px] h-[200px] sm:h-[300px] rounded-full bg-purple-500/10 blur-[90px]'
        />
      </div>

      {/* IRIS text - behind the Spline scene, bigger and shifted up */}
      <div className='absolute inset-0 z-10 flex items-center justify-center pointer-events-none -translate-y-[15%] md:-translate-y-[8%]'>
        <motion.h1
          initial={{ opacity: 0, y: 30, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className='font-hanson font-bold text-[18vw] sm:text-[20vw] md:text-[18vw] leading-none tracking-tight uppercase select-none text-center bg-gradient-to-b from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent'>
          I.R.I.S.
        </motion.h1>
      </div>

      {/* Spline 3D scene - in front of text, hidden on mobile */}
      <div className='absolute inset-0 z-20 hidden md:block'>
        {/* Still of the scene's opening frame, lines up with the live robot at any window size */}
        <picture>
          <source media={DESKTOP} srcSet='/robot-poster.webp' />
          <img
            src='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='
            alt=''
            fetchPriority='high'
            className={`absolute left-1/2 h-full w-auto max-w-none -translate-x-1/2 transition-opacity duration-300 ${
              isRobotReady ? "opacity-0" : "opacity-100"
            }`}
          />
        </picture>
        {isDesktop && (
          <div className='absolute inset-0'>
            {/* If the robot can't load, the still above stays visible */}
            <ErrorBoundary>
              <Spline
                scene='https://prod.spline.design/EQThF8nDrvGZcz3o/scene.splinecode'
                onLoad={handleRobotLoad}
              />
            </ErrorBoundary>
          </div>
        )}
      </div>

      {/* Slogan and button - behind the bot (same z as IRIS text) */}
      <div className='absolute inset-0 z-30 flex items-end md:items-center justify-center pointer-events-none pb-32 md:pb-0'>
        <div className='w-full max-w-7xl mx-auto px-6 sm:px-12 md:px-16 lg:px-20 flex flex-col md:flex-row items-start md:items-end justify-between gap-4 md:gap-6 md:mt-[28vh]'>
          {/* Left Column Slogan */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.7, ease: "easeOut" }}
            className='text-left font-poppins pointer-events-auto'>
            <p className='font-extrabold uppercase tracking-[0.28em] text-[10px] sm:text-xs md:text-sm text-white leading-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]'>
              INNOVATION &nbsp;&nbsp;&nbsp;&nbsp; RESEARCH
            </p>
            <p className='font-extrabold uppercase tracking-[0.28em] text-[10px] sm:text-xs md:text-sm text-white leading-none mt-2 sm:mt-3 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]'>
              INTELLIGENCE &nbsp;&nbsp;&nbsp;&nbsp; SUPPORT
            </p>
          </motion.div>

          {/* Right Column Action button */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.7, ease: "easeOut" }}
            className='flex-shrink-0 pointer-events-auto'>
            <button
              onClick={() => {
                const target = document.getElementById("about-us");
                if (target) target.scrollIntoView({ behavior: "smooth" });
              }}
              className='group flex items-center gap-2 px-6 py-3.5 bg-white hover:bg-zinc-100 text-black rounded-xl text-xs sm:text-sm font-bold font-poppins transition-all duration-300 shadow-[0_4px_15px_rgba(255,255,255,0.12)] hover:shadow-[0_8px_25px_rgba(255,255,255,0.22)] hover:scale-[1.03] cursor-pointer'>
              Read More
              <ChevronRight className='w-4 h-4 text-black group-hover:translate-x-1 transition-transform' />
            </button>
          </motion.div>
        </div>
      </div>

      {/* Bottom fade to black */}
      <div className='absolute bottom-0 left-0 right-0 h-[300px] z-25 pointer-events-none bg-gradient-to-t from-black to-transparent' />

      {/* Bottom Corner Overlays */}
      <div className='absolute bottom-8 left-6 sm:left-12 lg:left-20 text-left z-30 pointer-events-auto'>
        <p className='font-poppins text-[10px] sm:text-xs text-zinc-500 font-medium uppercase tracking-widest leading-none'>
          Created By
        </p>
        <p className='font-poppins text-xs sm:text-sm text-zinc-300 font-bold tracking-wide mt-1.5'>
          IRIS Website Team
        </p>
      </div>

      <div className='absolute bottom-8 right-6 sm:right-12 lg:right-20 text-right z-30 pointer-events-auto'>
        <button
          onClick={() => {
            const target = document.getElementById("about-us");
            if (target) target.scrollIntoView({ behavior: "smooth" });
          }}
          className='font-poppins text-xs sm:text-sm text-zinc-400 hover:text-white font-semibold tracking-wide flex items-center gap-2 transition-colors cursor-pointer focus:outline-none'>
          Scroll to explore
          <motion.span
            animate={{ y: [0, 4, 0] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
            className='inline-block'>
            ↓
          </motion.span>
        </button>
      </div>
    </section>
  );
}
