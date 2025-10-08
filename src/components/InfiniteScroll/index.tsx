'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useInView } from 'react-intersection-observer';

function Projects() {
  // Genre id 16 is Animation according to TMDB's genre list: https://developers.themoviedb.org/3/genres/get-movie-list
  const fetchMovies = async ({ pageParam = 1 }) => {
    const res = await fetch(
      `https://api.themoviedb.org/3/discover/movie?api_key=62ad8321a5a017dd14f50774871ddcb3&with_genres=16&page=${pageParam}`
    );
    if (!res.ok) throw new Error('Network response was not ok');
    const data = await res.json();
    console.log('TMDB API response:', data); // Log the parsed API response
    return data;
  };

  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status,
  } = useInfiniteQuery({
    queryKey: ['movies'],
    queryFn: fetchMovies,
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const nextPage = allPages.length + 1;
      return nextPage <= lastPage.total_pages ? nextPage : undefined;
    },
  });

  const { ref: sentinelRef, inView } = useInView({
    threshold: 1.0,
    rootMargin: '0px',
    triggerOnce: false,
  });

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (status === 'pending') {
    return <p className="text-center text-2xl mt-20">Loading...</p>;
  }
  if (status === 'error') {
    return <p className="text-center text-red-500 text-xl mt-20">Error: {error.message}</p>;
  }

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-4 pb-8">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {data.pages.map((group, i) => (
          <>
            {group.results.map((movie: { id: number; title: string; poster_path: string }) => (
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
          </>
        ))}
      </div>
      <div ref={sentinelRef} className="h-2" />
      <div className="text-center py-4 text-gray-500">
        {isFetchingNextPage ? 'Loading more...' : !hasNextPage ? 'Nothing more to load' : null}
      </div>
    </div>
  );
}

export default Projects;