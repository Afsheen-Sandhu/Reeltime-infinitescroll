// -- ApiResponse and Movie typings (moved from InfiniteScroll)
export interface Movie {
  id: number;
  title: string;
  poster_path: string;
}

export interface ApiResponse {
  page: number;
  results: Movie[];
  total_pages: number;
}

export default async function fetchMoviesApi(pageToFetch: number): Promise<ApiResponse> {
  const res = await fetch(
    `https://api.themoviedb.org/3/discover/movie?api_key=62ad8321a5a017dd14f50774871ddcb3&with_genres=16&include_adult=false&page=${pageToFetch}`
  );
  if (!res.ok) throw new Error('Network response was not ok');
  return res.json();
}
