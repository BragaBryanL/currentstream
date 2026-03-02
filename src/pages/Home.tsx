import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, ChevronRight, Star, Loader2 } from 'lucide-react';
import MovieCard from '../components/MovieCard';
import { 
  getTrendingMovies, 
  getNowPlayingMovies, 
  getUpcomingMovies,
  getTrendingTV,
  getGenres,
  getImageUrl,
  genreMap
} from '../services/tmdb';
import { mockTrendingMovies, mockTrendingTV, mockGenres } from '../data/mockData';
import { useTheme } from '../context/ThemeContext';

const Home = () => {
  const [heroMovie, setHeroMovie] = useState<any>(null);
  const [trendingMovies, setTrendingMovies] = useState<any[]>([]);
  const [nowPlaying, setNowPlaying] = useState<any[]>([]);
  const [upcoming, setUpcoming] = useState<any[]>([]);
  const [trendingTV, setTrendingTV] = useState<any[]>([]);
  const [genres, setGenres] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { theme } = useTheme();

  const bgColor = theme === 'dark' ? '#0a0a0a' : '#ffffff';
  const textColor = theme === 'dark' ? '#ffffff' : '#1a1a1a';
  const cardBg = theme === 'dark' ? '#141414' : '#f5f5f5';

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        const [trending, nowPlayingData, upcomingData, trendingTVData, genresData] = await Promise.all([
          getTrendingMovies('week', 1),
          getNowPlayingMovies(1),
          getUpcomingMovies(1),
          getTrendingTV('week', 1),
          getGenres()
        ]);
        
        setTrendingMovies(trending || []);
        setNowPlaying(nowPlayingData || []);
        setUpcoming(upcomingData || []);
        setTrendingTV(trendingTVData || []);
        setGenres(genresData || []);
        
        if (trending && trending.length > 0) {
          setHeroMovie(trending[0]);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        setTrendingMovies(mockTrendingMovies);
        setNowPlaying(mockTrendingMovies.slice(0, 5));
        setUpcoming(mockTrendingMovies.slice(3, 8));
        setTrendingTV(mockTrendingTV);
        setGenres(mockGenres);
        setHeroMovie(mockTrendingMovies[0]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getGenreNames = (genreIds: number[]) => {
    return genreIds?.map(id => genreMap[id] || 'Unknown').slice(0, 3) || [];
  };

  if (loading) {
    return (
      <div style={{ backgroundColor: bgColor, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Loader2 style={{ width: '48px', height: '48px', color: '#dc2626', animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: bgColor }}>
      {/* Hero Section */}
      <section style={{ position: 'relative', height: '60vh', width: '100%', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          {heroMovie?.backdrop_path && (
            <img 
              src={getImageUrl(heroMovie.backdrop_path, 'w1280')} 
              alt={heroMovie.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          )}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #0a0a0a 0%, rgba(10,10,10,0.6) 50%, transparent 100%)' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(10,10,10,0.9) 0%, rgba(10,10,10,0.4) 50%, transparent 100%)' }} />
        </div>

        <div style={{ position: 'relative', zIndex: 10, maxWidth: '1280px', margin: '0 auto', padding: '0 24px', paddingTop: '140px' }}>
          <div style={{ maxWidth: '500px', animation: 'fadeIn 0.6s ease-out' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <span style={{ backgroundColor: '#dc2626', color: 'white', fontSize: '12px', fontWeight: 700, padding: '4px 10px', borderRadius: '4px' }}>
                HD
              </span>
              <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12px' }}>{heroMovie?.release_date?.split('-')[0]}</span>
            </div>
            
            <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'white', marginBottom: '12px', lineHeight: 1.2 }}>
              {heroMovie?.title || 'Movie Title'}
            </h1>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: 'rgba(234,179,8,0.2)', padding: '4px 8px', borderRadius: '4px' }}>
                <Star style={{ width: '14px', height: '14px', color: '#eab308', fill: '#eab308' }} />
                <span style={{ color: 'white', fontWeight: 600, fontSize: '14px' }}>{heroMovie?.vote_average?.toFixed(1) || '0.0'}</span>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                {heroMovie?.genre_ids && getGenreNames(heroMovie.genre_ids).slice(0, 2).map((genre: string) => (
                  <Link 
                    key={genre}
                    to={`/genre/${genre}`}
                    style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px', backgroundColor: 'rgba(255,255,255,0.1)', padding: '4px 10px', borderRadius: '9999px' }}
                  >
                    {genre}
                  </Link>
                ))}
              </div>
            </div>

            <p style={{ color: '#d1d5db', fontSize: '14px', marginBottom: '20px', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
              {heroMovie?.overview || 'Movie overview goes here...'}
            </p>

            <div style={{ display: 'flex', gap: '12px' }}>
              <Link 
                to={`/movie/${heroMovie?.id || 1}`}
                style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#dc2626', color: 'white', padding: '10px 24px', borderRadius: '9999px', fontWeight: 600, fontSize: '14px', textDecoration: 'none' }}
              >
                <Play style={{ width: '16px', height: '16px', fill: 'white' }} />
                Watch Now
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Movies */}
      <section style={{ padding: '32px 0', backgroundColor: bgColor }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '22px', fontWeight: 700, color: textColor }}>Trending Movies</h2>
            <Link to="/search" style={{ color: '#dc2626', display: 'flex', alignItems: 'center', gap: '4px', textDecoration: 'none', fontSize: '14px' }}>
              See More <ChevronRight style={{ width: '14px', height: '14px' }} />
            </Link>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px' }}>
            {trendingMovies.slice(0, 10).map((movie: any, index: number) => (
              <div key={`${movie.id}-${index}`} style={{ animation: `fadeIn 0.5s ease-out ${index * 50}ms forwards`, opacity: 0 }}>
                <MovieCard movie={movie} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trending TV Shows */}
      <section style={{ padding: '32px 0', backgroundColor: bgColor }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '22px', fontWeight: 700, color: textColor }}>Trending TV Shows</h2>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px' }}>
            {trendingTV.slice(0, 10).map((show: any, index: number) => (
              <div key={`tv-${show.id}-${index}`} style={{ animation: `fadeIn 0.5s ease-out ${index * 50}ms forwards`, opacity: 0 }}>
                <MovieCard movie={show} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Genres */}
      <section style={{ padding: '32px 0', backgroundColor: theme === 'dark' ? '#050505' : '#f0f0f0' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
          <h2 style={{ fontSize: '22px', fontWeight: 700, color: textColor, marginBottom: '24px' }}>
            Browse by Genre
          </h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '12px' }}>
            {genres.slice(0, 18).map((genre: any, index: number) => (
              <Link
                key={genre.id}
                to={`/genre/${genre.id}`}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '12px', borderRadius: '8px', backgroundColor: cardBg, textDecoration: 'none', transition: 'transform 0.3s' }}
              >
                <span style={{ color: textColor, fontWeight: 500, fontSize: '13px', textTransform: 'capitalize' }}>
                  {genre.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
