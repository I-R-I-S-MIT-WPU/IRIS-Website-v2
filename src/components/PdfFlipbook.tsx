"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { pdfjs, Document, Page } from "react-pdf";
import HTMLFlipBook from "react-pageflip";

// react-pageflip's types don't match current React versions
const FlipBook = HTMLFlipBook as any;

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

// Below this width a two-page spread is too small to read, so show one page at a time
const SPREAD_MIN_WIDTH = 720;

const FlipPage = React.forwardRef<HTMLDivElement, { pageNumber: number; width: number }>(
  ({ pageNumber, width }, ref) => (
    <div ref={ref} className="overflow-hidden bg-white">
      <Page
        pageNumber={pageNumber}
        width={width}
        devicePixelRatio={Math.min(window.devicePixelRatio, 2)}
        renderTextLayer={false}
        renderAnnotationLayer={false}
      />
    </div>
  ),
);

export default function PdfFlipbook({ file, title }: { file: string; title: string }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<any>(null);
  const [frame, setFrame] = useState({ width: 0, maxHeight: 0 });
  const [numPages, setNumPages] = useState(0);
  const [ratio, setRatio] = useState(0); // page height / width
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.floor(entry.contentRect.width);
      // Only follow width changes: phones change height whenever the address bar hides
      setFrame((f) => (f.width === width ? f : { width, maxHeight: window.innerHeight * 0.85 }));
    });
    observer.observe(frameRef.current!);
    return () => observer.disconnect();
  }, []);

  const handleLoad = async (pdf: any) => {
    const { width, height } = (await pdf.getPage(1)).getViewport({ scale: 1 });
    setRatio(height / width);
    setNumPages(pdf.numPages);
  };

  const isSpread = frame.width >= SPREAD_MIN_WIDTH;
  const pageWidth = isSpread
    ? Math.floor(Math.min(frame.width / 2, frame.maxHeight / (ratio || 1)))
    : frame.width;
  const pageHeight = Math.floor(pageWidth * ratio);
  const isReady = numPages > 0 && pageWidth > 0;

  const first = isSpread ? current - (current % 2) : current;
  const last = Math.min(first + (isSpread ? 2 : 1), numPages);
  const buttonClass =
    "flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer";

  return (
    <div>
      <div ref={frameRef} className="flex justify-center">
        <Document
          file={file}
          onLoadSuccess={handleLoad}
          loading={
            <div className="flex items-center gap-3 py-32 text-gray-400">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-iris-purple border-t-transparent" />
              Loading the issue...
            </div>
          }
          error={
            <p className="py-32 text-center text-gray-400">
              The issue couldn't be shown here.{" "}
              <a href={file} target="_blank" rel="noopener noreferrer" className="text-iris-purple underline">
                Open the PDF
              </a>
            </p>
          }
        >
          {isReady && (
            <div
              className="overflow-hidden rounded-md shadow-2xl"
              style={{ width: isSpread ? pageWidth * 2 : pageWidth, height: pageHeight }}
            >
              {/* The library can't resize a fixed-size book, so remount it at the same page */}
              <FlipBook
                key={`${isSpread}-${pageWidth}`}
                ref={bookRef}
                startPage={first}
                width={pageWidth}
                height={pageHeight}
                size="fixed"
                usePortrait={!isSpread}
                showCover={false}
                maxShadowOpacity={0.4}
                mobileScrollSupport
                onFlip={(e: any) => setCurrent(e.data)}
              >
                {Array.from({ length: numPages }, (_, i) => (
                  <FlipPage key={i} pageNumber={i + 1} width={pageWidth} />
                ))}
              </FlipBook>
            </div>
          )}
        </Document>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Previous page"
            disabled={!isReady || first === 0}
            onClick={() => bookRef.current?.pageFlip()?.flipPrev()}
            className={buttonClass}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <p className="min-w-28 text-center text-sm tabular-nums text-gray-300" aria-live="polite">
            {isReady && `${last - first > 1 ? `Pages ${first + 1}–${last}` : `Page ${last}`} of ${numPages}`}
          </p>
          <button
            type="button"
            aria-label="Next page"
            disabled={!isReady || last >= numPages}
            onClick={() => bookRef.current?.pageFlip()?.flipNext()}
            className={buttonClass}
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
        <a
          href={file}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open the PDF of ${title}`}
          className="flex items-center gap-2 text-sm text-gray-400 transition-colors hover:text-white"
        >
          <ExternalLink className="h-4 w-4" />
          Open PDF
        </a>
      </div>
    </div>
  );
}
