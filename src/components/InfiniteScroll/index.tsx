'use client';

import React, { useEffect, useRef, useCallback, useState, useMemo } from 'react';

interface InfiniteScrollProps<T> {
  fetchData: (page: number) => Promise<{ results: T[]; total_pages: number }>;
  renderItem: (item: T) => React.ReactElement;
  direction?: 'down' | 'up';
  loadMore?: () => void;
  initialData?: T[];
  className?: string;
}

export function InfiniteScroll<T>({
  fetchData,
  renderItem,
  direction = 'down',
  loadMore,
  initialData,
  className
}: InfiniteScrollProps<T>) {
  const [data, setData] = useState<T[]>(initialData || []);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState<number | null>(null);
  const [initialLoading, setInitialLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasStarted, setHasStarted] = useState(false);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const topSentinelRef = useRef<HTMLDivElement | null>(null);

  const fetchItems = useCallback(async (pageToFetch: number, isLoadMore = false) => {
    if (isLoadMore) {
      setLoadingMore(true);
    } else {
      setInitialLoading(true);
    }
    setError(null);
    try {
      const response = await fetchData(pageToFetch);
      setData(prev => [...prev, ...response.results]);
      setTotalPages(response.total_pages);
    } catch (err: any) {
      setError(err.message || 'Unknown error');
    } finally {
      if (isLoadMore) {
        setLoadingMore(false);
      } else {
        setInitialLoading(false);
        setHasStarted(true);
      }
    }
  }, [fetchData]);

  // Initial fetch
  useEffect(() => {
    fetchItems(1);
  }, [fetchItems]);

  // Use the loadMore prop if provided, else default behavior
  const handleLoadMore = useCallback(() => {
    if (loadMore) {
      loadMore();
      return;
    }
    if (!initialLoading && !loadingMore && (totalPages === null || page < totalPages)) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchItems(nextPage, true);
    }
  }, [loadMore, initialLoading, loadingMore, page, totalPages, fetchItems]);

  useEffect(() => {
    const handleIntersect = (entries: IntersectionObserverEntry[]) => {
      const entry = entries[0];
      if (entry.isIntersecting && !initialLoading && !loadingMore && (totalPages === null || page < totalPages)) {
        handleLoadMore();
      }
    };

    if (!hasStarted) return;
    const node = direction === 'up' ? topSentinelRef.current : sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(handleIntersect, {
      root: null,
      threshold: 0,
      rootMargin: '0px',
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
    };
  }, [direction, hasStarted, handleLoadMore, initialLoading, loadingMore, totalPages, page]);

  const displayData = useMemo(() => {
    return direction === 'up' ? [...data].reverse() : data;
  }, [data, direction]);

  if (initialLoading && data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center mt-20 gap-3">
        <div className="h-8 w-8 rounded-full border-4 border-gray-300 border-t-gray-700 animate-spin" />
        <p className="text-center text-2xl">Loading...</p>
      </div>
    );
  }
  if (error && data.length === 0) {
    return <p className="text-center text-red-500 text-xl mt-20">Error: {error}</p>;
  }

  return (
    <div className={`flex-1 w-full max-w-7xl mx-auto px-4 pb-8 ${className || ''}`}>
      {direction === 'up' ? <div ref={topSentinelRef} className="h-2 bg-amber-900" /> : null}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {displayData.map((item) => renderItem(item))}
      </div>
      {direction === 'down' ? <div ref={sentinelRef} className="h-2 bg-amber-900" /> : null}
      <div className="text-center py-4 text-gray-500 flex items-center justify-center gap-2">
        {loadingMore && data.length > 0 ? (
          <>
            <span className="inline-block h-4 w-4 rounded-full border-2 border-gray-300 border-t-gray-700 animate-spin" />
            <span>Loading more...</span>
          </>
        ) : null}
        {!loadingMore && !initialLoading && totalPages !== null && page >= totalPages ? 'Nothing more to load' : null}
      </div>
    </div>
  );
}
