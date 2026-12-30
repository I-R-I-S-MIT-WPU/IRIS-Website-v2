"use client";

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Share, Bookmark, MessageSquare, Check, X, Send, Plus, Mail } from 'lucide-react';
import { getNewsletterComments, createNewsletterComment, createSubscriber } from '../lib/db';

// pdf.js needs browser globals (DOMMatrix) as soon as it is imported
const PdfFlipbook = dynamic(() => import('./PdfFlipbook'), { ssr: false });

export default function NewsletterDetail({ newsletter }: { newsletter: any }) {
  const id: string = newsletter.id;

  // Interactive features state
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [showCopied, setShowCopied] = useState(false);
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
    const savedBookmarks = JSON.parse(localStorage.getItem('iris_bookmarks') || '[]');
    setIsBookmarked(savedBookmarks.includes(id));
    getNewsletterComments(id).then(data => setComments(data)).catch(console.error);
  }, [id]);

  const handleShare = async () => {
    const linkToShare = newsletter.newsletter_file || window.location.href;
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
    if (!newCommentText.trim() || !newCommentName.trim()) return;
    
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

  return (
    <div className="min-h-screen bg-black text-white selection:bg-iris-purple/30 selection:text-white pb-20">
      {/* Ambient background glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-[-10%] w-[600px] h-[600px] rounded-full bg-purple-600/10 blur-[160px]" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-12 relative z-10">
        <Link
          href="/newsletter"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-10 transition-colors text-sm"
        >
          <ChevronLeft className="w-4 h-4" />
          All newsletters
        </Link>

        {/* Editorial Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto mb-12 max-w-3xl"
        >
          <div className="mb-10 border-b border-white/35 pb-8 text-center">
            <p className="font-masthead text-6xl leading-none sm:text-8xl">Iris Times</p>
            <hr className="my-6 border-white/35" />
            <p className="mb-3 text-xs font-medium uppercase tracking-widest text-gray-400">Newsletter</p>
            <h1 className="text-balance font-funnel text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
              {newsletter.title}
            </h1>
          </div>

          <div className="mx-auto max-w-xl">
            {newsletter.brief_heading && (
              <h2 className="mb-5 text-balance font-serif text-2xl font-bold italic leading-tight sm:text-3xl">
                {newsletter.brief_heading}
              </h2>
            )}
            {newsletter.excerpt && (
              <p className="mb-10 font-serif text-lg leading-relaxed text-gray-300">{newsletter.excerpt}</p>
            )}

            {/* Author and Actions Block */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 py-4 border-y border-white/20 w-full">
              <div className="flex flex-col">
                <div className="text-white text-sm font-semibold leading-relaxed">
                  By {newsletter.author || 'IRIS Author'}
                </div>
                <div className="text-gray-400 text-sm font-sans flex items-center gap-2 mt-1">
                  <span>{newsletter.date || 'Recently'}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2.5">
                <button type="button" aria-label="Copy link to the PDF" onClick={handleShare} className="cursor-pointer w-11 h-11 rounded-full border border-white/30 flex items-center justify-center text-gray-300 hover:text-white hover:border-white transition-colors relative">
                  {showCopied ? <Check className="w-4 h-4 text-green-400" /> : <Share className="w-4 h-4" />}
                </button>
                <button 
                  type="button"
                  aria-label="Bookmark this issue"
                  aria-pressed={isBookmarked}
                  onClick={handleBookmark}
                  className={`cursor-pointer w-11 h-11 rounded-full border flex items-center justify-center transition-colors ${
                    isBookmarked 
                      ? 'border-white text-white' 
                      : 'border-white/30 text-gray-300 hover:text-white hover:border-white'
                  }`}
                >
                  <Bookmark className="w-4 h-4" fill={isBookmarked ? "currentColor" : "none"} />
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
            <div className="w-full">
              <PdfFlipbook file={newsletter.newsletter_file} title={newsletter.title.trim()} />

              <div className="mt-20 grid items-start gap-6 md:grid-cols-[minmax(0,320px)_1fr]">
                {/* Mailing List Banner */}
                <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6 text-center flex flex-col items-center">
                  <Mail className="w-5 h-5 text-iris-purple mb-2" />
                  <h2 className="font-bold text-white text-lg mb-1 font-funnel">Get the next issue</h2>
                  <p className="text-gray-400 text-sm mb-4 leading-relaxed">
                    Leave your email to hear about new newsletters.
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
                        aria-label="Email address"
                        placeholder="Enter email address"
                        value={subscribeEmail}
                        onChange={(e) => setSubscribeEmail(e.target.value)}
                        className="w-full bg-black/50 border border-white/10 focus:border-iris-purple/50 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors"
                      />
                      <button
                        type="submit"
                        disabled={subscribing || !subscribeEmail.trim()}
                        className="w-full bg-white hover:bg-gray-200 text-black px-4 py-2.5 rounded-xl font-bold text-sm transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {subscribing ? 'Joining...' : 'Join'}
                      </button>
                    </form>
                  )}
                </div>

                {/* Comments Section */}
                <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6 flex flex-col gap-4 max-h-[500px]">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-3">
                    <MessageSquare className="w-5 h-5 text-iris-purple" /> 
                    <h2 className="text-lg font-bold text-white font-sans">Comments</h2>
                  </div>
                  <button 
                    type="button"
                    aria-label={showAddCommentForm ? "Cancel comment" : "Add a comment"}
                    onClick={() => setShowAddCommentForm(!showAddCommentForm)}
                    className="cursor-pointer w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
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
                        aria-label="Your name"
                        placeholder="Your Name"
                        required
                        value={newCommentName}
                        onChange={(e) => setNewCommentName(e.target.value)}
                        className="w-full bg-black/60 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-iris-purple transition-colors"
                      />
                      <textarea
                        aria-label="Your comment"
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
