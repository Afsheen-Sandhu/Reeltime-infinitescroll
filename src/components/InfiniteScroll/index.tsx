'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import fetchMoviesApi, { ApiResponse, Movie } from '../../lib/fetchMovies';

interface InfiniteScrollProps {
  direction?: 'down' | 'up';
  loadMore?: () => void;
}

function InfiniteScroll({ direction = 'down', loadMore }: InfiniteScrollProps) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Modified fetchMovies to support isFetching flag
  const fetchMovies = useCallback(async (pageToFetch: number, isLoadMore = false) => {
    if (isLoadMore) {
      setIsFetching(true);
    } else {
      setLoading(true);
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
        setIsFetching(false);
      } else {
        setLoading(false);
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
    } else if (!loading && !isFetching && (totalPages === null || page < totalPages)) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchMovies(nextPage, true);
    }
  }, [loadMore, loading, isFetching, page, totalPages, fetchMovies]);

  const handleIntersect = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const entry = entries[0];
      if (entry.isIntersecting && !loading && (totalPages === null || page < totalPages)) {
        handleLoadMore();
      }
    },
    [handleLoadMore, loading, page, totalPages]
  );

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new window.IntersectionObserver(handleIntersect, {
      root: null,
      threshold: 1.0,
      rootMargin: direction === 'down' ? '0px 0px 0px 0px' : '0px 0px 100% 0px',
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
    };
  }, [handleIntersect, direction]);

  if (loading && movies.length === 0) {
    return <p className="text-center text-2xl mt-20">Loading...</p>;
  }
  if (error && movies.length === 0) {
    return <p className="text-center text-red-500 text-xl mt-20">Error: {error}</p>;
  }

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-4 pb-8">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {movies.map((movie) => (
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
      <div ref={sentinelRef} className="h-2 bg-amber-900" />
      <div className="text-center py-4 text-gray-500">
        {isFetching && movies.length > 0 ? 'Loading more...' : null}
        {!isFetching && !loading && totalPages !== null && page >= totalPages ? 'Nothing more to load' : null}
      </div>
    </div>
  );
}

export default InfiniteScroll;