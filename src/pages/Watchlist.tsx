import { Link } from 'react-router-dom';
import { Heart, Trash2, Film, Tv } from 'lucide-react';
import MovieCard from '../components/MovieCard';
import { useWatchlist } from '../context/WatchlistContext';
import { useTheme } from '../context/ThemeContext';

const Watchlist = () => {
  const { watchlist, removeFromWatchlist, clearWatchlist } = useWatchlist();
  const { theme } = useTheme();
  
  const bgColor = theme === 'dark' ? '#0a0a0a' : '#ffffff';
  const textColor = theme === 'dark' ? '#ffffff' : '#1a1a1a';
  const cardBg = theme === 'dark' ? '#141414' : '#f5f5f5';
  const mutedColor = theme === 'dark' ? '#9ca3af' : '#6b7280';

  const movies = watchlist.filter(item => item.media_type === 'movie');
  const tvShows = watchlist.filter(item => item.media_type === 'tv');

  if (watchlist.length === 0) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: bgColor, paddingTop: '96px', paddingBottom: '48px' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
          <div style={{ textAlign: 'center', padding: '64px' }}>
            <Heart style={{ width: '64px', height: '64px', color: mutedColor, margin: '0 auto 16px' }} />
            <h2 style={{ fontSize: '24px', fontWeight: 700, color: textColor, marginBottom: '8px' }}>Your watchlist is empty</h2>
            <p style={{ color: mutedColor, marginBottom: '24px' }}>Start adding movies and TV shows to your watchlist</p>
            <Link 
              to="/"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', backgroundColor: '#dc2626', color: 'white', padding: '12px 24px', borderRadius: '9999px', fontWeight: 600, textDecoration: 'none' }}
            >
              <Film style={{ width: '20px', height: '20px' }} />
              Browse Movies
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: bgColor, paddingTop: '96px', paddingBottom: '48px' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
          <div>
            <h1 style={{ fontSize: '36px', fontWeight: 700, color: textColor, marginBottom: '8px' }}>My Watchlist</h1>
            <p style={{ color: mutedColor }}>{watchlist.length} items saved</p>
          </div>
          {watchlist.length > 0 && (
            <button
              onClick={clearWatchlist}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: cardBg, color: textColor, padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer' }}
            >
              <Trash2 style={{ width: '16px', height: '16px' }} />
              Clear All
            </button>
          )}
        </div>

        {/* Movies Section */}
        {movies.length > 0 && (
          <section style={{ marginBottom: '48px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
              <Film style={{ width: '24px', height: '24px', color: '#dc2626' }} />
              <h2 style={{ fontSize: '24px', fontWeight: 700, color: textColor }}>Movies ({movies.length})</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px' }}>
              {movies.map((item) => (
                <div key={item.id} style={{ position: 'relative' }} className="group">
                  <MovieCard movie={item} />
                  <button
                    onClick={() => removeFromWatchlist(item.id)}
                    style={{ position: 'absolute', top: '8px', right: '8px', backgroundColor: '#dc2626', color: 'white', padding: '8px', borderRadius: '50%', border: 'none', cursor: 'pointer', opacity: 0, transition: 'opacity 0.2s' }}
                  >
                    <Trash2 style={{ width: '16px', height: '16px' }} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TV Shows Section */}
        {tvShows.length > 0 && (
          <section>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
              <Tv style={{ width: '24px', height: '24px', color: '#dc2626' }} />
              <h2 style={{ fontSize: '24px', fontWeight: 700, color: textColor }}>TV Shows ({tvShows.length})</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px' }}>
              {tvShows.map((item) => (
                <div key={item.id} style={{ position: 'relative' }} className="group">
                  <MovieCard movie={item} />
                  <button
                    onClick={() => removeFromWatchlist(item.id)}
                    style={{ position: 'absolute', top: '8px', right: '8px', backgroundColor: '#dc2626', color: 'white', padding: '8px', borderRadius: '50%', border: 'none', cursor: 'pointer', opacity: 0, transition: 'opacity 0.2s' }}
                  >
                    <Trash2 style={{ width: '16px', height: '16px' }} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default Watchlist;
