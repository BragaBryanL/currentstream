import { mockTrendingMovies, mockTrendingTV, mockGenres } from '../data/mockData';

const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

// Free TMDB API key - get your own at https://www.themoviedb.org/settings/api
const API_KEY = '2dca580c2a14b55200e784d157207b4d';

export const genreMap: Record<number, string> = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy',
  80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family',
  14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music',
  9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi', 10770: 'TV Movie',
  53: 'Thriller', 10752: 'War', 37: 'Western',
  10762: 'Kids', 10763: 'News', 10764: 'Reality', 10765: 'Sci-Fi & Fantasy',
  10766: 'Soap', 10767: 'Talk', 10768: 'War & Politics',
};

export const genreSlugMap: Record<string, number> = {
  'action': 28, 'adventure': 12, 'animation': 16, 'anime': 16,
  'comedy': 35, 'crime': 80, 'documentary': 99, 'drama': 18,
  'family': 10751, 'fantasy': 14, 'history': 36, 'horror': 27,
  'music': 10402, 'mystery': 9648, 'romance': 10749, 'sci-fi': 878,
  'sci fi': 878, 'science fiction': 878, 'thriller': 53, 'war': 10752, 'western': 37,
};

export const getOptimizedImageUrl = {
  poster: (path: string, size: 'w92' | 'w154' | 'w185' | 'w342' | 'w500' | 'w780' | 'original' = 'w342') => 
    path ? `${IMAGE_BASE_URL}/${size}${path}` : '',
  backdrop: (path: string, size: 'w300' | 'w780' | 'w1280' | 'original' = 'w1280') => 
    path ? `${IMAGE_BASE_URL}/${size}${path}` : '',
  profile: (path: string, size: 'w45' | 'w185' | 'h632' | 'original' = 'w185') => 
    path ? `${IMAGE_BASE_URL}/${size}${path}` : '',
};

export const getImageUrl = (path: string, size: string = 'original'): string => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `${IMAGE_BASE_URL}/${size}${path}`;
};

// Generic fetch with error handling
const fetchFromAPI = async (endpoint: string, params: Record<string, string> = {}) => {
  const url = new URL(`${BASE_URL}${endpoint}`);
  url.searchParams.set('api_key', API_KEY);
  Object.entries(params).forEach(([key, value]) => {
    if (value) url.searchParams.set(key, value);
  });
  
  const response = await fetch(url.toString());
  if (!response.ok) throw new Error(`API Error: ${response.status}`);
  const data = await response.json();
  return data.results || [];
};

export const getTrendingMovies = async (timeWindow: 'day' | 'week' = 'week', page: number = 1) => {
  try {
    return await fetchFromAPI(`/trending/movie/${timeWindow}`, { page: page.toString() });
  } catch {
    return mockTrendingMovies;
  }
};

export const getPopularMovies = async (page: number = 1) => {
  try {
    return await fetchFromAPI('/movie/popular', { page: page.toString() });
  } catch {
    return mockTrendingMovies;
  }
};

export const getTopRatedMovies = async (page: number = 1) => {
  try {
    return await fetchFromAPI('/movie/top_rated', { page: page.toString() });
  } catch {
    return mockTrendingMovies;
  }
};

export const getUpcomingMovies = async (page: number = 1) => {
  try {
    return await fetchFromAPI('/movie/upcoming', { page: page.toString() });
  } catch {
    return mockTrendingMovies;
  }
};

export const getNowPlayingMovies = async (page: number = 1) => {
  try {
    return await fetchFromAPI('/movie/now_playing', { page: page.toString() });
  } catch {
    return mockTrendingMovies;
  }
};

export const getMovieDetails = async (id: string) => {
  const response = await fetch(`${BASE_URL}/movie/${id}?api_key=${API_KEY}`);
  return response.json();
};

export const getMovieCredits = async (id: string) => {
  const response = await fetch(`${BASE_URL}/movie/${id}/credits?api_key=${API_KEY}`);
  return response.json();
};

export const getSimilarMovies = async (id: string) => {
  const response = await fetch(`${BASE_URL}/movie/${id}/similar?api_key=${API_KEY}`);
  const data = await response.json();
  return data.results || [];
};

export const getTVCredits = async (id: string) => {
  const response = await fetch(`${BASE_URL}/tv/${id}/credits?api_key=${API_KEY}`);
  return response.json();
};

export const getSimilarTV = async (id: string) => {
  const response = await fetch(`${BASE_URL}/tv/${id}/similar?api_key=${API_KEY}`);
  const data = await response.json();
  return data.results || [];
};

export const searchMovies = async (query: string, page: number = 1) => {
  try {
    return await fetchFromAPI('/search/movie', { query, page: page.toString() });
  } catch {
    return [];
  }
};

export const getMoviesByGenre = async (genreId: number, page: number = 1) => {
  try {
    return await fetchFromAPI('/discover/movie', { with_genres: genreId.toString(), page: page.toString(), sort_by: 'popularity.desc' });
  } catch {
    return [];
  }
};

export const getFilteredMovies = async (params: {
  year?: number;
  genreId?: number;
  rating?: number;
  language?: string;
  sortBy?: string;
  page?: number;
}) => {
  const { year, genreId, rating, language, sortBy = 'popularity.desc', page = 1 } = params;
  const url = new URL(`${BASE_URL}/discover/movie`);
  url.searchParams.set('api_key', API_KEY);
  url.searchParams.set('page', page.toString());
  url.searchParams.set('sort_by', sortBy);
  if (year) url.searchParams.set('primary_release_year', year.toString());
  if (genreId) url.searchParams.set('with_genres', genreId.toString());
  if (rating) url.searchParams.set('vote_average.gte', rating.toString());
  if (language) url.searchParams.set('with_original_language', language);
  
  try {
    const response = await fetch(url.toString());
    const data = await response.json();
    return data.results || [];
  } catch {
    return [];
  }
};

export const getTrendingTV = async (timeWindow: 'day' | 'week' = 'week', page: number = 1) => {
  try {
    return await fetchFromAPI(`/trending/tv/${timeWindow}`, { page: page.toString() });
  } catch {
    return mockTrendingTV;
  }
};

export const getPopularTV = async (page: number = 1) => {
  try {
    return await fetchFromAPI('/tv/popular', { page: page.toString() });
  } catch {
    return mockTrendingTV;
  }
};

export const getTopRatedTV = async (page: number = 1) => {
  try {
    return await fetchFromAPI('/tv/top_rated', { page: page.toString() });
  } catch {
    return mockTrendingTV;
  }
};

export const getTVOnTheAir = async (page: number = 1) => {
  try {
    return await fetchFromAPI('/tv/on_the_air', { page: page.toString() });
  } catch {
    return mockTrendingTV;
  }
};

export const getTVAiringToday = async (page: number = 1) => {
  try {
    return await fetchFromAPI('/tv/airing_today', { page: page.toString() });
  } catch {
    return mockTrendingTV;
  }
};

export const getTVDetails = async (id: string) => {
  const response = await fetch(`${BASE_URL}/tv/${id}?api_key=${API_KEY}`);
  return response.json();
};

export const searchTV = async (query: string, page: number = 1) => {
  try {
    return await fetchFromAPI('/search/tv', { query, page: page.toString() });
  } catch {
    return [];
  }
};

export const getTVByGenre = async (genreId: number, page: number = 1) => {
  try {
    return await fetchFromAPI('/discover/tv', { with_genres: genreId.toString(), page: page.toString(), sort_by: 'popularity.desc' });
  } catch {
    return [];
  }
};

export const getFilteredTV = async (params: {
  year?: number;
  genreId?: number;
  rating?: number;
  language?: string;
  sortBy?: string;
  page?: number;
}) => {
  const { year, genreId, rating, language, sortBy = 'popularity.desc', page = 1 } = params;
  const url = new URL(`${BASE_URL}/discover/tv`);
  url.searchParams.set('api_key', API_KEY);
  url.searchParams.set('page', page.toString());
  url.searchParams.set('sort_by', sortBy);
  if (year) url.searchParams.set('first_air_date_year', year.toString());
  if (genreId) url.searchParams.set('with_genres', genreId.toString());
  if (rating) url.searchParams.set('vote_average.gte', rating.toString());
  if (language) url.searchParams.set('with_original_language', language);
  
  try {
    const response = await fetch(url.toString());
    const data = await response.json();
    return data.results || [];
  } catch {
    return [];
  }
};

export const searchAll = async (query: string, page: number = 1) => {
  const [movieResults, tvResults] = await Promise.all([
    searchMovies(query, page),
    searchTV(query, page)
  ]);
  
  return {
    movies: movieResults,
    tv: tvResults,
    all: [...movieResults.map((m: any) => ({ ...m, media_type: 'movie' })), ...tvResults.map((t: any) => ({ ...t, media_type: 'tv' }))]
  };
};

export const getGenres = async () => {
  try {
    const response = await fetch(`${BASE_URL}/genre/movie/list?api_key=${API_KEY}`);
    const data = await response.json();
    return data.genres || [];
  } catch {
    return mockGenres;
  }
};

export const getTVGenres = async () => {
  try {
    const response = await fetch(`${BASE_URL}/genre/tv/list?api_key=${API_KEY}`);
    const data = await response.json();
    return data.genres || [];
  } catch {
    return mockGenres;
  }
};

export const getAvailableYears = () => {
  const currentYear = new Date().getFullYear();
  const years = [];
  for (let year = currentYear; year >= 1900; year--) {
    years.push(year);
  }
  return years;
};

export const getAvailableLanguages = () => [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'zh', name: 'Chinese' },
  { code: 'hi', name: 'Hindi' },
  { code: 'ru', name: 'Russian' },
  { code: 'pt', name: 'Portuguese' },
];

// TV Show - Get seasons info
export const getTVSeasons = async (id: string) => {
  try {
    const response = await fetch(`${BASE_URL}/tv/${id}?api_key=${API_KEY}`);
    return response.json();
  } catch {
    return { seasons: [] };
  }
};

// TV Show - Get episodes for a specific season
export const getSeasonEpisodes = async (tvId: string, seasonNumber: number) => {
  try {
    const response = await fetch(`${BASE_URL}/tv/${tvId}/season/${seasonNumber}?api_key=${API_KEY}`);
    return response.json();
  } catch {
    return { episodes: [] };
  }
};
