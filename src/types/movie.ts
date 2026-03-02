export interface Movie {
  id: string;
  title: string;
  year: number;
  rating: number;
  image: string;
  backdrop: string;
  description: string;
  genres: string[];
  duration: string;
  director: string;
  cast: string[];
  quality: string;
}

export interface MovieResponse {
  results: Movie[];
  totalPages: number;
  totalResults: number;
}

export interface Genre {
  id: string;
  name: string;
  icon: string;
}
