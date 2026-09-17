import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Play, Share, Bookmark, MessageSquare, Gift, Check, X, Send, Plus, Mail } from 'lucide-react';
import { getNewsletterById, getNewsletterComments, createNewsletterComment, createSubscriber } from '../lib/db';
import { pdfjs, Document, Page } from 'react-pdf';
import HTMLFlipBook from 'react-pageflip';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Type assertion because react-pageflip's types are sometimes incompatible with newer React versions
const FlipBook = HTMLFlipBook as any;

const PDFPage = React.forwardRef<HTMLDivElement, { pageNumber: number; width: number }>(
  ({ pageNumber, width }, ref) => {
    return (
      <div ref={ref} className="bg-white overflow-hidden shadow-[inset_0_0_40px_rgba(0,0,0,0.1)] border-l border-black/5">
        <Page 
          pageNumber={pageNumber} 
          renderTextLayer={false}
          renderAnnotationLayer={false}
          width={width}
        />
      </div>
    );
  }
);

// Set up PDF worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export default function NewsletterDetail() {
  const { id } = useParams<{ id: string }>();
  const [newsletter, setNewsletter] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [numPages, setNumPages] = useState<number>();
  const [pdfAspectRatio, setPdfAspectRatio] = useState<number>(1.414); // Default to A4
  const [pdfPageIndex, setPdfPageIndex] = useState(0);
  const flipBookRef = React.useRef<any>(null);

  // Interactive features state
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [showCopied, setShowCopied] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [newCommentText, setNewCommentText] = useState("");
  const [newCommentName, setNewCommentName] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [showAddCommentForm, setShowAddCommentForm] = useState(false);

  // Mailing List state
  const [subscribeEmail, setSubscribeEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [subscribeSuccess, setSubscribeSuccess] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subscribeEmail) return;
    setSubscribing(true);
    try {
      await createSubscriber(subscribeEmail);
      setSubscribeSuccess(true);
      setSubscribeEmail('');
      setTimeout(() => setSubscribeSuccess(false), 5000);
    } catch (err) {
      console.error(err);
      alert("Failed to subscribe.");
    } finally {
      setSubscribing(false);
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    if (id) {
      // Load bookmark state
      const savedBookmarks = JSON.parse(localStorage.getItem('iris_bookmarks') || '[]');
      setIsBookmarked(savedBookmarks.includes(id));
      
      // Load comments
      getNewsletterComments(id).then(data => setComments(data)).catch(console.error);

      getNewsletterById(id)
        .then(data => {
          setNewsletter(data);
          setLoading(false);
        })
        .catch(() => {
          setNewsletter(null);
          setLoading(false);
        });
    }
  }, [id]);

  const handleShare = async () => {
    const linkToShare = newsletter?.newsletter_file || window.location.href;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(linkToShare);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = linkToShare;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        textArea.remove();
      }
      setShowCopied(true);
      setTimeout(() => setShowCopied(false), 3000);
    } catch (err) {
      console.error("Failed to copy link: ", err);
      alert("Could not copy automatically. The link is: " + linkToShare);
    }
  };

  const handleBookmark = () => {
    const savedBookmarks = JSON.parse(localStorage.getItem('iris_bookmarks') || '[]');
    if (isBookmarked) {
      const newBookmarks = savedBookmarks.filter((b: string) => b !== id);
      localStorage.setItem('iris_bookmarks', JSON.stringify(newBookmarks));
      setIsBookmarked(false);
    } else {
      savedBookmarks.push(id);
      localStorage.setItem('iris_bookmarks', JSON.stringify(savedBookmarks));
      setIsBookmarked(true);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || !newCommentName.trim() || !id) return;
    
    setSubmittingComment(true);
    try {
      const newComment = await createNewsletterComment({
        newsletter_id: id,
        author_name: newCommentName.trim(),
        content: newCommentText.trim()
      });
      setComments([...comments, newComment]);
      setNewCommentText("");
    } catch (err) {
      console.error(err);
      alert("Failed to post comment.");
    } finally {
      setSubmittingComment(false);
    }
  };

  async function onDocumentLoadSuccess(pdf: any) {
    setNumPages(pdf.numPages);
    try {
      const page = await pdf.getPage(1);
      const viewport = page.getViewport({ scale: 1 });
      if (viewport.width && viewport.height) {
        setPdfAspectRatio(viewport.height / viewport.width);
      }
    } catch (e) {
      console.error("Failed to get PDF aspect ratio:", e);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <p className="text-gray-500">Loading newsletter...</p>
      </div>
    );
  }

  if (!newsletter) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center">
        <h1 className="text-white text-3xl font-bold mb-4">Newsletter Not Found</h1>
        <Link to="/newsletter" className="text-iris-purple hover:text-white transition-colors">
          Return to Newsletters
        </Link>
      </div>
    );
  }

  // Fit the PDF perfectly to the viewport layout
  const screenWidth = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const screenHeight = typeof window !== 'undefined' ? window.innerHeight : 800;
  
  // Decrease PDF size to fit 68% of screen height (max 730px) so it's a bit smaller inside its stretched container
  let pageHeight = Math.min(screenHeight * 0.68, 730);
  let pageWidth = pageHeight / pdfAspectRatio;

  // On tablets, if two pages side-by-side exceed screen width, scale down to fit screen
  if (screenWidth >= 768 && screenWidth < 1024 && pageWidth * 2 > screenWidth - 64) {
    pageWidth = (screenWidth - 64) / 2;
    pageHeight = pageWidth * pdfAspectRatio;
  }

  // On mobile, maximize width
  if (screenWidth <= 768) {
    pageWidth = screenWidth - 32;
    pageHeight = pageWidth * pdfAspectRatio;
  }

  return (
    <div className="min-h-screen bg-black text-white selection:bg-iris-purple/30 selection:text-white pb-20">
      {/* Ambient background glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-[-10%] w-[600px] h-[600px] rounded-full bg-purple-600/10 blur-[160px]" />
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-8 pt-12 relative z-10">
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors font-sans text-sm"
        >
          <ChevronLeft className="w-4 h-4" />
          Back Home
        </Link>

        {/* Editorial Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full flex flex-col items-center mb-12"
        >
          {/* Top Tag */}
          <div className="text-center mb-12 inline-flex flex-col items-center px-[2.5px] border-b border-white/35 pb-8">
            <div 
              className="text-white text-center mb-6" 
              style={{ 
                fontFamily: '"Cloister Black", "Old English Text MT", "Engravers Old English BT", serif', 
                fontSize: '90px', 
                fontWeight: 400,
                fontStyle: 'normal',
                fontVariant: 'normal',
                fontKerning: 'auto',
                fontOpticalSizing: 'auto',
                fontStretch: '100%',
                fontVariationSettings: 'normal',
                fontFeatureSettings: 'normal',
                textTransform: 'none',
                textDecoration: 'none',
                textAlign: 'center',
                textIndent: '0px',
                letterSpacing: '7px'
              }}
            >
              Iris  Times
            </div>
            <hr className="border-t border-white/35 w-full mb-6" />
            <h4 
              className="text-gray-400 mb-2 mx-auto inline-block" 
              style={{
                fontFamily: '"nyt-franklin", helvetica, arial, sans-serif',
                fontSize: '13px',
                fontWeight: 500,
                fontStyle: 'normal',
                fontVariant: 'normal',
                fontKerning: 'auto',
                fontOpticalSizing: 'auto',
                fontStretch: '100%',
                fontVariationSettings: 'normal',
                fontFeatureSettings: 'normal',
                textTransform: 'uppercase',
                textDecoration: 'none',
                textAlign: 'start',
                textIndent: '0px',
                letterSpacing: '0.05em'
              }}
            >
              Newsletter
            </h4>
            <h2 
              className="text-white"
              style={{
                fontFamily: '"Archivo Black", sans-serif',
                fontSize: '50px',
                fontWeight: 700,
                fontStyle: 'normal',
                fontVariant: 'normal',
                fontKerning: 'auto',
                fontOpticalSizing: 'auto',
                fontStretch: '100%',
                fontVariationSettings: 'normal',
                fontFeatureSettings: 'normal',
                textTransform: 'capitalize',
                textDecoration: 'none',
                textAlign: 'center',
                textIndent: '0px',
                letterSpacing: '20px'
              }}
            >
              {newsletter.title}
            </h2>
          </div>

          {/* Title & Excerpt */}
          <div className="w-full text-left max-w-xl mx-auto">
            <h1 
              className="text-white mb-6"
              style={{
                fontFamily: '"nyt-cheltenham", "cheltenham-fallback-georgia", "cheltenham-fallback-noto", georgia, "times new roman", times, serif',
                fontSize: '32px',
                fontWeight: 700,
                fontStyle: 'italic',
                fontVariant: 'normal',
                fontKerning: 'auto',
                fontOpticalSizing: 'auto',
                fontStretch: '100%',
                fontVariationSettings: 'normal',
                fontFeatureSettings: 'normal',
                textTransform: 'none',
                textDecoration: 'none',
                textAlign: 'left',
                textIndent: '0px',
                lineHeight: '1.15',
                letterSpacing: '-0.02em'
              }}
            >
              {newsletter.brief_heading || newsletter.title}
            </h1>
            
            {newsletter.excerpt && (
              <p 
                className="text-gray-300 leading-[1.6] mb-10"
                style={{
                  fontFamily: '"nyt-cheltenham", "cheltenham-fallback-georgia", "cheltenham-fallback-noto", georgia, "times new roman", times, serif',
                  fontSize: '19px',
                  fontWeight: 300,
                  fontStyle: 'normal',
                  fontVariant: 'normal',
                  fontKerning: 'auto',
                  fontOpticalSizing: 'auto',
                  fontStretch: '100%',
                  fontVariationSettings: 'normal',
                  fontFeatureSettings: 'normal',
                  textTransform: 'none',
                  textDecoration: 'none',
                  textAlign: 'start',
                  textIndent: '0px'
                }}
              >
                {newsletter.excerpt}
              </p>
            )}
            
            {/* Author and Actions Block */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 py-4 border-y border-white/20 w-full mb-12">
              <div className="flex flex-col">
                <div className="text-white text-base font-bold font-sans">
                  By {newsletter.author || 'IRIS Author'}
                </div>
                <div className="text-gray-400 text-sm font-sans flex items-center gap-2 mt-1">
                  <span>I'm a contributor to IRIS.</span>
                  <span className="text-gray-600">|</span>
                  <span>{newsletter.date || 'Recently'}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2.5">
                <button onClick={handleShare} className="w-8 h-8 rounded-full border border-white/30 flex items-center justify-center text-gray-300 hover:text-white hover:border-white transition-colors relative">
                  {showCopied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Share className="w-3.5 h-3.5" />}
                </button>
                <button 
                  onClick={handleBookmark} 
                  className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
                    isBookmarked 
                      ? 'border-white text-white' 
                      : 'border-white/30 text-gray-300 hover:text-white hover:border-white'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" fill={isBookmarked ? "currentColor" : "none"} />
                </button>
                <button 
                  onClick={() => {
                    // Smooth scroll to comments on mobile, or focus input on desktop
                    const commentInput = document.querySelector('input[placeholder="Your Name"]') as HTMLInputElement;
                    if (commentInput) {
                      commentInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      setTimeout(() => commentInput.focus(), 500);
                    }
                  }} 
                  className="w-8 h-8 rounded-full border border-white/30 flex items-center justify-center text-gray-300 hover:text-white hover:border-white transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Content Viewer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col items-center w-full max-w-[100%] mx-auto"
        >
          {newsletter.newsletter_file ? (
            <div className="flex flex-col lg:flex-row items-stretch justify-center gap-10 pb-12 w-full px-4 lg:px-12 relative z-10">
              {/* Left Side: PDF Viewer */}
              <div className="w-full flex-grow flex flex-col items-center justify-center overflow-hidden rounded-xl shrink-0 mx-auto relative group">
                <Document
                  file={newsletter.newsletter_file}
                  onLoadSuccess={onDocumentLoadSuccess}
                  loading={
                    <div className="py-20 text-gray-400 flex items-center gap-3">
                      <div className="w-5 h-5 border-2 border-iris-purple border-t-transparent rounded-full animate-spin" />
                      Rendering Document...
                    </div>
                  }
                  error={<div className="py-20 text-red-400">Failed to load the document. Ensure it is a valid PDF.</div>}
                >
                  <div className="shadow-2xl rounded-[5px] overflow-hidden flex items-center justify-center shrink-0 mx-auto relative" style={{ width: (pageWidth * 2 + 50) + 'px', height: pageHeight + 'px' }}>
                    <FlipBook
                      ref={flipBookRef}
                      width={pageWidth}
                      height={pageHeight}
                      size="fixed"
                      minWidth={315}
                      maxWidth={1000}
                      minHeight={400}
                      maxHeight={1533}
                      maxShadowOpacity={0.5}
                      showCover={false}
                      usePortrait={false}
                      mobileScrollSupport={true}
                      className="flipbook-container"
                    >
                      {Array.from(new Array(numPages || 0), (el, index) => (
                        <PDFPage 
                          key={index} 
                          pageNumber={index + 1} 
                          width={pageWidth} 
                        />
                      ))}
                    </FlipBook>
                  </div>
                </Document>

                <button 
                  onClick={() => flipBookRef.current?.pageFlip()?.flipPrev()}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20 hover:bg-black/80 shadow-lg cursor-pointer backdrop-blur-sm border border-white/10"
                >
                  <ChevronLeft className="w-7 h-7 ml-[-2px]" />
                </button>
                
                <button 
                  onClick={() => flipBookRef.current?.pageFlip()?.flipNext()}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20 hover:bg-black/80 shadow-lg cursor-pointer backdrop-blur-sm border border-white/10"
                >
                  <ChevronRight className="w-7 h-7 mr-[-2px]" />
                </button>
              </div>

              {/* Right Side: Sidebar */}
              <div className="w-full max-w-xs flex flex-col gap-6 shrink-0 mx-auto lg:mx-0">
                {/* Mailing List Banner */}
                <div className="bg-zinc-900/40 border border-white/5 rounded-2xl p-4 text-center flex flex-col items-center">
                  <Mail className="w-5 h-5 text-iris-purple mb-2" />
                  <h3 className="font-bold text-white text-sm mb-1 font-funnel">Enter the newsletter era</h3>
                  <p className="text-gray-400 text-[11px] mb-3 leading-relaxed">
                    Get latest updates to our newsletter's
                  </p>
                  
                  {subscribeSuccess ? (
                    <div className="w-full flex items-center justify-center gap-2 bg-iris-purple border border-iris-purple/30 text-white px-3 py-2.5 rounded-xl transition-all">
                      <Check className="w-3.5 h-3.5" />
                      <span className="text-xs font-medium">Subscribed</span>
                    </div>
                  ) : (
                    <form onSubmit={handleSubscribe} className="w-full flex flex-col gap-2">
                      <input
                        type="email"
                        required
                        placeholder="Enter email address"
                        value={subscribeEmail}
                        onChange={(e) => setSubscribeEmail(e.target.value)}
                        className="w-full bg-black/50 border border-white/10 focus:border-iris-purple/50 rounded-xl px-3 py-2.5 text-white text-xs outline-none transition-colors"
                      />
                      <button
                        type="submit"
                        disabled={subscribing || !subscribeEmail.trim()}
                        className="w-full bg-white hover:bg-gray-200 text-black px-4 py-2.5 rounded-xl font-bold text-xs transition-colors disabled:opacity-50"
                      >
                        {subscribing ? 'Joining...' : 'Join'}
                      </button>
                    </form>
                  )}
                </div>

                {/* Comments Section */}
                <div className="bg-zinc-900/40 border border-white/5 rounded-2xl p-4 flex flex-col gap-4 h-[500px]">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-3">
                    <MessageSquare className="w-5 h-5 text-iris-purple" /> 
                    <h2 className="text-lg font-bold text-white font-sans">Comments</h2>
                  </div>
                  <button 
                    onClick={() => setShowAddCommentForm(!showAddCommentForm)}
                    className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                  >
                    {showAddCommentForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </button>
                </div>
                
                {showAddCommentForm ? (
                  <div className="pt-2 animate-in fade-in slide-in-from-top-4 duration-300">
                    <form onSubmit={(e) => { handleCommentSubmit(e); setShowAddCommentForm(false); }} className="flex flex-col gap-4 bg-black/20 p-5 rounded-xl border border-white/10">
                      <h3 className="text-white font-bold text-sm mb-1">Leave a Comment</h3>
                      <input
                        type="text"
                        placeholder="Your Name"
                        required
                        value={newCommentName}
                        onChange={(e) => setNewCommentName(e.target.value)}
                        className="w-full bg-black/60 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-iris-purple transition-colors"
                      />
                      <textarea
                        placeholder="Share your thoughts..."
                        required
                        value={newCommentText}
                        onChange={(e) => setNewCommentText(e.target.value)}
                        rows={3}
                        className="w-full bg-black/60 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-iris-purple resize-none transition-colors"
                      />
                      <button
                        type="submit"
                        disabled={submittingComment || !newCommentText.trim() || !newCommentName.trim()}
                        className="w-full bg-iris-purple text-white font-bold font-sans py-2.5 rounded-lg flex items-center justify-center gap-2 hover:bg-iris-purple/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                      >
                        <Send className="w-4 h-4" />
                        {submittingComment ? "Posting..." : "Post Comment"}
                      </button>
                    </form>
                  </div>
                ) : (
                  <div className="flex-1 overflow-y-auto flex flex-col gap-4 custom-scrollbar pr-2">
                    {comments.length === 0 ? (
                      <div className="text-center text-gray-500 py-10 font-sans flex flex-col items-center gap-3">
                        <MessageSquare className="w-8 h-8 opacity-20" />
                        <p className="text-sm">No comments yet.<br/>Be the first to share your thoughts!</p>
                      </div>
                    ) : (
                      comments.map((comment) => (
                        <div key={comment.id} className="bg-black/60 border border-white/10 rounded-xl p-5 flex flex-col gap-3 shadow-sm shrink-0">
                          <div className="flex items-center justify-between">
                            <span className="font-extrabold text-white font-sans text-base">{comment.author_name}</span>
                            <span className="text-xs text-gray-400 font-sans">
                              {new Date(comment.created_at).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-gray-400 text-[13px] font-sans font-light leading-relaxed">
                            {comment.content}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
          ) : (
            <div className="max-w-full mx-auto prose prose-invert prose-lg w-full font-serif text-gray-300 leading-relaxed">
              {/* Fallback to normal text content if no file is uploaded */}
              {newsletter.content ? (
                <div dangerouslySetInnerHTML={{ __html: newsletter.content }} />
              ) : (
                <p className="text-gray-500 text-center py-20 font-sans">No document attached.</p>
              )}
            </div>
          )}
        </motion.div>
      </div>
      


      {/* Toast Alert */}
      <AnimatePresence>
        {showCopied && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-10 right-10 z-50 bg-zinc-900 border border-white/10 text-white px-5 py-3.5 rounded-lg shadow-2xl font-sans text-sm font-medium flex items-center gap-3"
          >
            <div className="w-6 h-6 rounded-full bg-iris-purple/20 flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5 text-iris-purple" />
            </div>
            PDF Link Copied
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
