import { InfiniteScroll } from "@/components/InfiniteScroll";
import fetchMoviesApi, { Movie } from "@/lib/fetchMovies";

interface MoviesProps {
  direction?: 'down' | 'up';
}

export function Movies({ direction = 'down' }: MoviesProps) {
  return (
    <InfiniteScroll<Movie>
      fetchData={fetchMoviesApi}
      renderItem={(movie) => (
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
      )}
      direction={direction}
    />
  );
}
