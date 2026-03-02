import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronRight, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import MovieCard from '../components/MovieCard';
import { getMoviesByGenre, getGenres } from '../services/tmdb';
import { useTheme } from '../context/ThemeContext';

const slugToId: Record<string, number> = {
  'action': 28, 'anime': 16, 'comedy': 35, 'horror': 27, 'sci-fi': 878,
  'science-fiction': 878, 'drama': 18, 'thriller': 53, 'romance': 10749,
  'animation': 16, 'adventure': 12, 'crime': 80, 'documentary': 99,
  'family': 10751, 'fantasy': 14, 'history': 36, 'music': 10402,
  'mystery': 9648, 'war': 10752, 'western': 37,
};

const Genre = () => {
  const { genreId } = useParams<{ genreId: string }>();
  const { theme } = useTheme();
  
  const bgColor = theme === 'dark' ? '#0a0a0a' : '#ffffff';
  const textColor = theme === 'dark' ? '#ffffff' : '#1a1a1a';
  const cardBg = theme === 'dark' ? '#141414' : '#f5f5f5';
  const mutedColor = theme === 'dark' ? '#9ca3af' : '#6b7280';
  const borderColor = theme === 'dark' ? '#333333' : '#e0e0e0';
  
  const [movies, setMovies] = useState<any[]>([]);
  const [genres, setGenres] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const MOVIES_PER_PAGE = 20;

  const getGenreId = (): number => {
    const id = genreId;
    if (!id) return 28;
    const numId = parseInt(id);
    if (!isNaN(numId)) return numId;
    return slugToId[id.toLowerCase()] || 28;
  };

  const currentGenreId = getGenreId();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setPage(1);
        setHasMore(true);
        
        const [genresData, moviesData] = await Promise.all([
          getGenres(),
          getMoviesByGenre(currentGenreId, 1)
        ]);
        
        setGenres(genresData);
        setMovies(moviesData);
        setHasMore(moviesData.length >= MOVIES_PER_PAGE);
      } catch (error) {
        console.error('Error fetching genre data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [genreId, currentGenreId]);

  const loadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const newMovies = await getMoviesByGenre(currentGenreId, nextPage);
      if (newMovies.length === 0) {
        setHasMore(false);
      } else {
        setMovies([...movies, ...newMovies]);
        setPage(nextPage);
        setHasMore(newMovies.length >= MOVIES_PER_PAGE);
      }
    } catch (error) {
      console.error('Error loading more movies:', error);
    } finally {
      setLoadingMore(false);
    }
  };

  const showLess = async () => {
    setPage(1);
    setHasMore(true);
    const freshMovies = await getMoviesByGenre(currentGenreId, 1);
    setMovies(freshMovies);
  };

  const getGenreDisplayName = (): string => {
    if (!genreId) return 'Movies';
    const slugMap: Record<string, string> = {
      'action': 'Action', 'anime': 'Anime', 'comedy': 'Comedy', 'horror': 'Horror',
      'science-fiction': 'Sci-Fi', 'sci-fi': 'Sci-Fi', 'drama': 'Drama', 'thriller': 'Thriller',
      'romance': 'Romance', 'animation': 'Animation', 'adventure': 'Adventure'
    };
    if (slugMap[genreId.toLowerCase()]) return slugMap[genreId.toLowerCase()];
    const numId = parseInt(genreId);
    if (!isNaN(numId)) {
      const genre = genres.find(g => g.id === numId);
      if (genre) return genre.name;
    }
    return genreId;
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: bgColor, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: '96px' }}>
        <Loader2 style={{ width: '48px', height: '48px', color: '#dc2626', animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: bgColor, paddingTop: '96px', paddingBottom: '48px' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: mutedColor, marginBottom: '32px' }}>
          <Link to="/" style={{ color: mutedColor, textDecoration: 'none' }}>Home</Link>
          <ChevronRight style={{ width: '16px', height: '16px' }} />
          <span style={{ color: textColor }}>{getGenreDisplayName()}</span>
        </div>

        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '36px', fontWeight: 700, color: textColor, marginBottom: '16px' }}>
            {getGenreDisplayName()} Movies
          </h1>
          <p style={{ color: mutedColor }}>
            Discover the best {getGenreDisplayName()} movies to stream online
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '32px', paddingBottom: '16px', borderBottom: `1px solid ${borderColor}`, overflowX: 'auto' }}>
          {genres.slice(0, 10).map((genre) => (
            <Link
              key={genre.id}
              to={`/genre/${genre.id}`}
              style={{
                padding: '8px 16px',
                borderRadius: '9999px',
                fontSize: '14px',
                fontWeight: 500,
                textDecoration: 'none',
                backgroundColor: genre.id === currentGenreId ? '#dc2626' : cardBg,
                color: genre.id === currentGenreId ? 'white' : mutedColor,
                whiteSpace: 'nowrap'
              }}
            >
              {genre.name}
            </Link>
          ))}
        </div>

        {movies.length > 0 ? (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px' }}>
              {movies.map((movie: any, index: number) => (
                <div key={`${movie.id}-${index}`} style={{ animation: `fadeIn 0.5s ease-out ${(index % 20) * 30}ms forwards`, opacity: 0 }}>
                  <MovieCard movie={movie} />
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginTop: '40px' }}>
              {page > 1 && (
                <button
                  onClick={showLess}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: cardBg, color: textColor, padding: '12px 24px', borderRadius: '9999px', fontWeight: 500, border: 'none', cursor: 'pointer' }}
                >
                  <ChevronUp style={{ width: '20px', height: '20px' }} />
                  Show Less
                </button>
              )}
              <button
                onClick={loadMore}
                disabled={loadingMore}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: cardBg, color: textColor, padding: '12px 24px', borderRadius: '9999px', fontWeight: 500, border: 'none', cursor: 'pointer' }}
              >
                {loadingMore ? (
                  <Loader2 style={{ width: '20px', height: '20px', animation: 'spin 1s linear infinite' }} />
                ) : (
                  <ChevronDown style={{ width: '20px', height: '20px' }} />
                )}
                Load More Movies
              </button>
            </div>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: '64px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 700, color: textColor, marginBottom: '8px' }}>No movies found</h2>
            <p style={{ color: mutedColor }}>Try selecting a different genre</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Genre;
