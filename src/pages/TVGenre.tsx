import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronRight, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import MovieCard from '../components/MovieCard';
import { getTVByGenre, getTVGenres } from '../services/tmdb';
import { useTheme } from '../context/ThemeContext';

const useInfiniteScroll = (callback: () => void, hasMore: boolean) => {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const lastElementRef = useCallback((node: HTMLDivElement | null) => {
    if (observerRef.current) observerRef.current.disconnect();
    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        callback();
      }
    });
    if (node) observerRef.current.observe(node);
  }, [callback, hasMore]);
  return lastElementRef;
};

const TVGenre = () => {
  const { genreId } = useParams<{ genreId: string }>();
  const { theme } = useTheme();
  
  const bgColor = theme === 'dark' ? '#0a0a0a' : '#ffffff';
  const textColor = theme === 'dark' ? '#ffffff' : '#1a1a1a';
  const cardBg = theme === 'dark' ? '#141414' : '#f5f5f5';
  const mutedColor = theme === 'dark' ? '#9ca3af' : '#6b7280';
  const borderColor = theme === 'dark' ? '#333333' : '#e0e0e0';
  
  const [shows, setShows] = useState<any[]>([]);
  const [genres, setGenres] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const MOVIES_PER_PAGE = 20;

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setPage(1);
        setHasMore(true);
        
        const id = parseInt(genreId || '10766');
        
        const [genresData, showsData] = await Promise.all([
          getTVGenres(),
          getTVByGenre(id, 1)
        ]);
        
        setGenres(genresData);
        setShows(showsData);
        setHasMore(showsData.length >= MOVIES_PER_PAGE);
      } catch (error) {
        console.error('Error fetching TV genre data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (genreId) fetchData();
  }, [genreId]);

  const loadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const id = parseInt(genreId || '10766');
      const nextPage = page + 1;
      const newShows = await getTVByGenre(id, nextPage);
      if (newShows.length === 0) {
        setHasMore(false);
      } else {
        setShows([...shows, ...newShows]);
        setPage(nextPage);
        setHasMore(newShows.length >= MOVIES_PER_PAGE);
      }
    } catch (error) {
      console.error('Error loading more shows:', error);
    } finally {
      setLoadingMore(false);
    }
  };

  const showLess = async () => {
    setPage(1);
    setHasMore(true);
    const id = parseInt(genreId || '10766');
    const freshShows = await getTVByGenre(id, 1);
    setShows(freshShows);
  };

  const lastElementRef = useInfiniteScroll(loadMore, hasMore && !loadingMore);

  const getGenreName = (): string => {
    const id = parseInt(genreId || '10766');
    const genre = genres.find(g => g.id === id);
    return genre?.name || 'TV Shows';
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
          <span style={{ color: textColor }}>{getGenreName()} TV Shows</span>
        </div>

        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '36px', fontWeight: 700, color: textColor, marginBottom: '16px' }}>
            {getGenreName()} TV Shows
          </h1>
          <p style={{ color: mutedColor }}>
            Discover the best {getGenreName()} TV shows to stream online
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '32px', paddingBottom: '16px', borderBottom: `1px solid ${borderColor}`, overflowX: 'auto' }}>
          {genres.slice(0, 10).map((genre) => (
            <Link
              key={genre.id}
              to={`/tv-genre/${genre.id}`}
              style={{
                padding: '8px 16px',
                borderRadius: '9999px',
                fontSize: '14px',
                fontWeight: 500,
                textDecoration: 'none',
                backgroundColor: parseInt(genreId || '0') === genre.id ? '#dc2626' : cardBg,
                color: parseInt(genreId || '0') === genre.id ? 'white' : mutedColor,
                whiteSpace: 'nowrap'
              }}
            >
              {genre.name}
            </Link>
          ))}
        </div>

        {shows.length > 0 ? (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px' }}>
              {shows.map((show: any, index: number) => (
                <div 
                  key={`${show.id}-${index}`}
                  style={{ animation: `fadeIn 0.5s ease-out ${(index % 20) * 30}ms forwards`, opacity: 0 }}
                  ref={index === shows.length - 1 ? lastElementRef : null}
                >
                  <MovieCard movie={show} />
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
                Load More
              </button>
            </div>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: '64px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 700, color: textColor, marginBottom: '8px' }}>No shows found</h2>
            <p style={{ color: mutedColor }}>Try selecting a different genre</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TVGenre;
