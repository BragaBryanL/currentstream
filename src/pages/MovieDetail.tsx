import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Play, Star, Clock, Calendar, ChevronLeft, Loader2, Plus, Check, Heart, Share2, Download } from 'lucide-react';
import MovieCard from '../components/MovieCard';
import { getMovieDetails, getMoviesByGenre, getImageUrl, genreMap } from '../services/tmdb';
import { useTheme } from '../context/ThemeContext';
import { useWatchlist } from '../context/WatchlistContext';

const MovieDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { theme } = useTheme();
  const { watchlist, addToWatchlist, removeFromWatchlist } = useWatchlist();
  
  const bgColor = theme === 'dark' ? '#0a0a0a' : '#ffffff';
  const textColor = theme === 'dark' ? '#ffffff' : '#1a1a1a';
  const cardBg = theme === 'dark' ? '#141414' : '#f5f5f5';
  const mutedColor = theme === 'dark' ? '#9ca3af' : '#6b7280';
  const borderColor = theme === 'dark' ? '#333333' : '#e0e0e0';
  
  const [movie, setMovie] = useState<any>(null);
  const [similarMovies, setSimilarMovies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const isInWatchlist = watchlist.some((m: any) => m.id === parseInt(id || '0'));

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const movieData = await getMovieDetails(id);
        setMovie(movieData);
        
        if (movieData?.genres?.length > 0) {
          const genreId = movieData.genres[0].id;
          const similar = await getMoviesByGenre(genreId, 1);
          setSimilarMovies(similar.filter((m: any) => m.id !== parseInt(id)).slice(0, 5));
        }
      } catch (error) {
        console.error('Error fetching movie:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const toggleWatchlist = () => {
    if (!movie) return;
    if (isInWatchlist) {
      removeFromWatchlist(movie.id);
    } else {
      addToWatchlist({
        id: movie.id,
        title: movie.title,
        poster_path: movie.poster_path,
        vote_average: movie.vote_average,
        release_date: movie.release_date,
        media_type: 'movie'
      });
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: bgColor, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: '80px' }}>
        <Loader2 style={{ width: '48px', height: '48px', color: '#dc2626', animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  if (!movie) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: bgColor, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '36px', fontWeight: 700, color: textColor, marginBottom: '16px' }}>Movie Not Found</h1>
          <Link to="/" style={{ color: '#dc2626', textDecoration: 'none' }}>Go back home</Link>
        </div>
      </div>
    );
  }

  const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : 'N/A';

  return (
    <div style={{ minHeight: '100vh', backgroundColor: bgColor }}>
      {/* Hero Backdrop */}
      <div style={{ position: 'relative', height: '60vh', width: '100%' }}>
        {movie.backdrop_path && (
          <img 
            src={getImageUrl(movie.backdrop_path, 'w1280')} 
            alt={movie.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        )}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #0a0a0a 0%, rgba(10,10,10,0.6) 50%, transparent 100%)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(10,10,10,0.9) 0%, rgba(10,10,10,0.4) 50%, transparent 100%)' }} />
      </div>

      {/* Content */}
      <div style={{ position: 'relative', maxWidth: '1280px', margin: '0 auto', padding: '0 24px', marginTop: '-200px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {/* Poster */}
          <div style={{ flexShrink: 0 }}>
            {movie.poster_path && (
              <img 
                src={getImageUrl(movie.poster_path, 'w500')} 
                alt={movie.title}
                style={{ width: '288px', borderRadius: '12px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', margin: '0 auto' }}
              />
            )}
          </div>

          {/* Info */}
          <div style={{ flex: 1 }}>
            <Link 
              to="/" 
              style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: mutedColor, marginBottom: '16px', textDecoration: 'none' }}
            >
              <ChevronLeft style={{ width: '16px', height: '16px' }} /> Back
            </Link>

            <h1 style={{ fontSize: '36px', fontWeight: 800, color: textColor, marginBottom: '24px' }}>
              {movie.title}
            </h1>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: 'rgba(234,179,8,0.2)', padding: '4px 12px', borderRadius: '9999px' }}>
                <Star style={{ width: '20px', height: '20px', color: '#eab308', fill: '#eab308' }} />
                <span style={{ color: 'white', fontWeight: 600 }}>{movie.vote_average?.toFixed(1)}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: mutedColor }}>
                <Calendar style={{ width: '16px', height: '16px' }} />
                <span>{movie.release_date?.split('-')[0]}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: mutedColor }}>
                <Clock style={{ width: '16px', height: '16px' }} />
                <span>{runtime}</span>
              </div>
              <span style={{ backgroundColor: '#dc2626', color: 'white', fontSize: '14px', fontWeight: 700, padding: '4px 12px', borderRadius: '4px' }}>
                HD
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '24px' }}>
              {movie.genres?.map((genre: any) => (
                <Link 
                  key={genre.id}
                  to={`/genre/${genre.id}`}
                  style={{ color: textColor, backgroundColor: cardBg, padding: '8px 16px', borderRadius: '9999px', textDecoration: 'none', textTransform: 'capitalize', fontSize: '14px' }}
                >
                  {genre.name}
                </Link>
              ))}
            </div>

            <p style={{ color: mutedColor, fontSize: '18px', marginBottom: '32px', lineHeight: 1.7 }}>
              {movie.overview}
            </p>

            <div style={{ display: 'flex', gap: '16px', marginBottom: '32px', flexWrap: 'wrap' }}>
<Link 
                to={`/player/${id}`}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#dc2626', color: 'white', padding: '12px 32px', borderRadius: '9999px', fontWeight: 600, textDecoration: 'none' }}
              >
                <Play style={{ width: '20px', height: '20px', fill: 'white' }} />
                Watch Now
              </Link>
              <button 
                onClick={toggleWatchlist}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(255,255,255,0.1)', color: textColor, padding: '12px 24px', borderRadius: '9999px', fontWeight: 600, border: 'none', cursor: 'pointer', backdropFilter: 'blur(4px)' }}
              >
                {isInWatchlist ? <Check style={{ width: '20px', height: '20px' }} /> : <Plus style={{ width: '20px', height: '20px' }} />}
                {isInWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
              </button>
              <button style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(255,255,255,0.1)', color: textColor, padding: '12px', borderRadius: '50%', border: 'none', cursor: 'pointer', backdropFilter: 'blur(4px)' }}>
                <Share2 style={{ width: '20px', height: '20px' }} />
              </button>
            </div>

            {/* Details */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', backgroundColor: cardBg, borderRadius: '12px', padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Star style={{ width: '20px', height: '20px', color: 'white' }} />
                </div>
                <div>
                  <p style={{ color: mutedColor, fontSize: '12px' }}>Rating</p>
                  <p style={{ color: textColor, fontWeight: 600 }}>{movie.vote_count} votes</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Clock style={{ width: '20px', height: '20px', color: 'white' }} />
                </div>
                <div>
                  <p style={{ color: mutedColor, fontSize: '12px' }}>Runtime</p>
                  <p style={{ color: textColor, fontWeight: 600 }}>{runtime}</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Calendar style={{ width: '20px', height: '20px', color: 'white' }} />
                </div>
                <div>
                  <p style={{ color: mutedColor, fontSize: '12px' }}>Release Date</p>
                  <p style={{ color: textColor, fontWeight: 600 }}>{movie.release_date}</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Heart style={{ width: '20px', height: '20px', color: 'white' }} />
                </div>
                <div>
                  <p style={{ color: mutedColor, fontSize: '12px' }}>Popularity</p>
                  <p style={{ color: textColor, fontWeight: 600 }}>{Math.round(movie.popularity).toLocaleString()}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Similar Movies */}
        {similarMovies.length > 0 && (
          <section style={{ padding: '48px 0' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 700, color: textColor, marginBottom: '24px' }}>Similar Movies</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px' }}>
              {similarMovies.map((m) => (
                <MovieCard key={m.id} movie={m} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default MovieDetail;
