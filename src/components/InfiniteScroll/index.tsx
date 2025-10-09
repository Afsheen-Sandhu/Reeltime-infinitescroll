'use client';

import { useEffect, useRef, useCallback, useState, useMemo } from 'react';
import fetchMoviesApi, { ApiResponse, Movie } from '../../lib/fetchMovies';

interface InfiniteScrollProps {
  direction?: 'down' | 'up';
  loadMore?: () => void;
}

function InfiniteScroll({ direction = 'down', loadMore }: InfiniteScrollProps) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState<number | null>(null);
  const [initialLoading, setInitialLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasStarted, setHasStarted] = useState(false);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const topSentinelRef = useRef<HTMLDivElement | null>(null);

  // Modified fetchMovies to support isFetching flag (always append; render handles order)
  const fetchMovies = useCallback(async (pageToFetch: number, isLoadMore = false) => {
    if (isLoadMore) {
      setLoadingMore(true);
    } else {
      setInitialLoading(true);
    }
    setError(null);
    try{
      const data = await fetchMoviesApi(pageToFetch);
      setMovies(prev => [...prev, ...data.results]);
      setTotalPages(data.total_pages);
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
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchMovies(1);
  }, [fetchMovies]);

  // Use the loadMore prop if provided, else default behavior
  const handleLoadMore = useCallback(() => {
    if (loadMore) {
      loadMore();
      return;
    }
    if (!initialLoading && !loadingMore && (totalPages === null || page < totalPages)) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchMovies(nextPage, true);
    }
  }, [loadMore, initialLoading, loadingMore, page, totalPages, fetchMovies]);

  const handleIntersect = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const entry = entries[0];
      if (entry.isIntersecting && !initialLoading && !loadingMore && (totalPages === null || page < totalPages)) {
        handleLoadMore();
      }
    },
    [handleLoadMore, initialLoading, loadingMore, page, totalPages]
  );

  useEffect(() => {
    if (!hasStarted) return;
    const node = direction === 'up' ? topSentinelRef.current : sentinelRef.current;
    if (!node) return;
    const observer = new window.IntersectionObserver(handleIntersect, {
      root: null,
      threshold: 1,
      rootMargin: '0px',
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
    };
  }, [handleIntersect, direction, hasStarted]);

  const displayMovies = useMemo(() => {
    return direction === 'up' ? [...movies].reverse() : movies;
  }, [movies, direction]);

  if (initialLoading && movies.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center mt-20 gap-3">
        <div className="h-8 w-8 rounded-full border-4 border-gray-300 border-t-gray-700 animate-spin" />
        <p className="text-center text-2xl">Loading...</p>
      </div>
    );
  }
  if (error && movies.length === 0) {
    return <p className="text-center text-red-500 text-xl mt-20">Error: {error}</p>;
  }

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-4 pb-8">
      {direction === 'up' ? <div ref={topSentinelRef} className="h-2 bg-amber-900" /> : null}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {displayMovies.map((movie) => (
          <div
            key={movie.id}
            className="bg-white rounded-lg shadow hover:shadow-lg transition flex flex-col items-center p-3 min-h-[240px]"
          >
            <img
              src={movie.poster_path ? `https://image.tmdb.org/t/p/w300${movie.poster_path}` : 'https://via.placeholder.com/160x240?text=No+Image'}
              alt={movie.title}
              className="w-32 h-48 object-cover rounded mb-2 bg-gray-200"
            />
            <span className="font-medium text-center text-gray-700 text-base line-clamp-2">{movie.title}</span>
          </div>
        ))}
      </div>
      {direction === 'down' ? <div ref={sentinelRef} className="h-2 bg-amber-900" /> : null}
      <div className="text-center py-4 text-gray-500 flex items-center justify-center gap-2">
        {loadingMore && movies.length > 0 ? (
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

export default InfiniteScroll;