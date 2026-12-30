import { useEffect, useRef, useState } from "react";

export const BATCH = 6;

// Renders a list a batch at a time: put `sentinelRef` on an element after the list.
// shortcut: every post's summary is still sent up front so search covers all posts; paginate the query past a few hundred posts.
export function useLazyList<T>(items: T[]) {
  const [count, setCount] = useState(BATCH);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const hasMore = count < items.length;

  // Re-observing after each batch keeps loading while the sentinel is still in view.
  useEffect(() => {
    if (!hasMore || !sentinelRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setCount((c) => c + BATCH),
      { rootMargin: "300px" },
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [count, hasMore]);

  return { visible: items.slice(0, count), hasMore, sentinelRef };
}
