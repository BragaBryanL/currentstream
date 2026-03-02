import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Play, Star, Loader2, Plus, Check, ChevronLeft, Share2, Tv, Calendar } from 'lucide-react';
import { getTVDetails, getTVByGenre, getImageUrl, getSeasonEpisodes } from '../services/tmdb';
import { useWatchlist } from '../context/WatchlistContext';
import { useTheme } from '../context/ThemeContext';
import MovieCard from '../components/MovieCard';

const TVDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [show, setShow] = useState<any>(null);
  const [similar, setSimilar] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [seasons, setSeasons] = useState<any[]>([]);
  const [selectedSeason, setSelectedSeason] = useState<number>(1);
  const [episodes, setEpisodes] = useState<any[]>([]);
  const [selectedEpisode, setSelectedEpisode] = useState<number>(1);
  const { watchlist, addToWatchlist, removeFromWatchlist } = useWatchlist();
  
  const bgColor = theme === 'dark' ? '#0a0a0a' : '#ffffff';
  const textColor = theme === 'dark' ? '#ffffff' : '#1a1a1a';
  const cardBg = theme === 'dark' ? '#141414' : '#f5f5f5';
  const mutedColor = theme === 'dark' ? '#9ca3af' : '#6b7280';
  
  const isInWatchlist = watchlist.some((m: any) => m.id === parseInt(id || '0'));

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const showData = await getTVDetails(id!);
        setShow(showData);
        
        // Get valid seasons (exclude specials)
        if (showData?.seasons) {
          const validSeasons = showData.seasons.filter((s: any) => s.season_number > 0);
          setSeasons(validSeasons);
          
          // Fetch episodes for first season
          if (validSeasons.length > 0) {
            const firstSeason = validSeasons[0].season_number;
            setSelectedSeason(firstSeason);
            try {
              const episodesData = await getSeasonEpisodes(id!, firstSeason);
              setEpisodes(episodesData.episodes || []);
            } catch (e) {
              console.error('Error fetching episodes:', e);
            }
          }
        }
        
        if (showData?.genres?.length > 0) {
          const genreId = showData.genres[0].id;
          const similarShows = await getTVByGenre(genreId, 1);
          setSimilar(similarShows.filter((s: any) => s.id !== parseInt(id || '0')).slice(0, 5));
        }
      } catch (error) {
        console.error('Error fetching show details:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchData();
  }, [id]);

  // Fetch episodes when season changes
  useEffect(() => {
    const fetchEpisodes = async () => {
      if (!id || !selectedSeason) return;
      try {
        const episodesData = await getSeasonEpisodes(id, selectedSeason);
        setEpisodes(episodesData.episodes || []);
        if (episodesData.episodes?.length > 0) {
          setSelectedEpisode(1);
        }
      } catch (e) {
        console.error('Error fetching episodes:', e);
      }
    };
    fetchEpisodes();
  }, [id, selectedSeason]);

  const toggleWatchlist = () => {
    if (!show) return;
    if (isInWatchlist) {
      removeFromWatchlist(show.id);
    } else {
      addToWatchlist({
        id: show.id,
        title: show.name,
        poster_path: show.poster_path,
        vote_average: show.vote_average,
        release_date: show.first_air_date,
        media_type: 'tv'
      });
    }
  };

  const handleWatchNow = () => {
    // Navigate to player with TV type
    navigate(`/player/${id}?type=tv&season=${selectedSeason}&episode=${selectedEpisode}`);
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: bgColor, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: '80px' }}>
        <Loader2 style={{ width: '48px', height: '48px', color: '#dc2626', animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  if (!show) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: bgColor, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: '80px' }}>
        <div style={{ color: textColor }}>Show not found</div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: bgColor, paddingTop: '64px' }}>
      {/* Hero Backdrop */}
      <div style={{ position: 'relative', height: '60vh', width: '100%' }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          {show.backdrop_path && (
            <img 
              src={getImageUrl(show.backdrop_path, 'w1280')} 
              alt={show.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          )}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #0a0a0a 0%, rgba(10,10,10,0.8) 50%, transparent 100%)' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(10,10,10,0.9) 0%, rgba(10,10,10,0.5) 50%, transparent 100%)' }} />
        </div>
      </div>

      {/* Content */}
      <div style={{ position: 'relative', zIndex: 10, maxWidth: '1280px', margin: '0 auto', padding: '0 24px', marginTop: '-160px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {/* Poster */}
          <div style={{ flexShrink: 0 }}>
            {show.poster_path && (
              <img 
                src={getImageUrl(show.poster_path, 'w500')} 
                alt={show.name}
                style={{ width: '256px', borderRadius: '12px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', margin: '0 auto' }}
              />
            )}
          </div>

          {/* Details */}
          <div style={{ flex: 1 }}>
            <Link 
              to="/" 
              style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: mutedColor, marginBottom: '16px', textDecoration: 'none' }}
            >
              <ChevronLeft style={{ width: '16px', height: '16px' }} /> Back
            </Link>
            
            <h1 style={{ fontSize: '36px', fontWeight: 800, color: textColor, marginBottom: '24px' }}>
              {show.name}
            </h1>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
              {show.first_air_date && (
                <span style={{ color: mutedColor }}>
                  {show.first_air_date.split('-')[0]}
                </span>
              )}
              {show.number_of_seasons && (
                <span style={{ color: mutedColor }}>
                  {show.number_of_seasons} Seasons
                </span>
              )}
              {show.number_of_episodes && (
                <span style={{ color: mutedColor }}>
                  {show.number_of_episodes} Episodes
                </span>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: 'rgba(234,179,0.2)', padding: '4px 8px', borderRadius: '4px' }}>
                <Star style={{ width: '16px', height: '16px', color: '#eab308', fill: '#eab308' }} />
                <span style={{ color: 'white', fontWeight: 600 }}>{show.vote_average?.toFixed(1)}</span>
              </div>
              {show.genres && (
                <div style={{ display: 'flex', gap: '8px' }}>
                  {show.genres.map((genre: any) => (
                    <Link 
                      key={genre.id}
                      to={`/tv-genre/${genre.id}`}
                      style={{ color: mutedColor, fontSize: '14px', backgroundColor: 'rgba(255,255,255,0.1)', padding: '4px 12px', borderRadius: '9999px', textDecoration: 'none', textTransform: 'capitalize' }}
                    >
                      {genre.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <p style={{ color: mutedColor, fontSize: '18px', marginBottom: '32px' }}>
              {show.overview || 'No overview available.'}
            </p>

            <div style={{ display: 'flex', gap: '16px', marginBottom: '32px', flexWrap: 'wrap' }}>
              <button 
                onClick={handleWatchNow}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#dc2626', color: 'white', padding: '12px 32px', borderRadius: '9999px', fontWeight: 600, border: 'none', cursor: 'pointer' }}
              >
                <Play style={{ width: '20px', height: '20px', fill: 'white' }} />
                Watch Now
              </button>
              <button 
                onClick={toggleWatchlist}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: isInWatchlist ? '#dc2626' : 'rgba(255,255,255,0.1)', color: 'white', padding: '12px 24px', borderRadius: '9999px', fontWeight: 600, border: 'none', cursor: 'pointer' }}
              >
                {isInWatchlist ? <Check style={{ width: '20px', height: '20px' }} /> : <Plus style={{ width: '20px', height: '20px' }} />}
                {isInWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
              </button>
              <button style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.1)', color: 'white', padding: '12px', borderRadius: '50%', border: 'none', cursor: 'pointer' }}>
                <Share2 style={{ width: '20px', height: '20px' }} />
              </button>
            </div>

            {/* Season & Episode Selector */}
            {seasons.length > 0 && (
              <div style={{ backgroundColor: cardBg, padding: '20px', borderRadius: '12px', marginBottom: '32px' }}>
                <h3 style={{ color: textColor, fontSize: '16px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Tv style={{ width: '20px', height: '20px', color: '#dc2626' }} />
                  Select Season & Episode
                </h3>
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  <div style={{ flex: '1', minWidth: '150px' }}>
                    <label style={{ color: mutedColor, fontSize: '12px', marginBottom: '6px', display: 'block' }}>Season</label>
                    <select
                      value={selectedSeason}
                      onChange={(e) => setSelectedSeason(Number(e.target.value))}
                      style={{
                        width: '100%',
                        backgroundColor: bgColor,
                        color: textColor,
                        border: '1px solid rgba(255,255,255,0.1)',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '14px'
                      }}
                    >
                      {seasons.map((season: any) => (
                        <option key={season.id} value={season.season_number}>
                          Season {season.season_number} {season.name ? `(${season.name})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div style={{ flex: '1', minWidth: '150px' }}>
                    <label style={{ color: mutedColor, fontSize: '12px', marginBottom: '6px', display: 'block' }}>Episode</label>
                    <select
                      value={selectedEpisode}
                      onChange={(e) => setSelectedEpisode(Number(e.target.value))}
                      style={{
                        width: '100%',
                        backgroundColor: bgColor,
                        color: textColor,
                        border: '1px solid rgba(255,255,255,0.1)',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '14px'
                      }}
                    >
                      {episodes.map((episode: any) => (
                        <option key={episode.id} value={episode.episode_number}>
                          Episode {episode.episode_number}: {episode.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                    <button
                      onClick={handleWatchNow}
                      style={{
                        backgroundColor: '#dc2626',
                        color: 'white',
                        padding: '10px 24px',
                        borderRadius: '8px',
                        border: 'none',
                        cursor: 'pointer',
                        fontWeight: 600,
                        fontSize: '14px'
                      }}
                    >
                      Play Episode
                    </button>
                  </div>
                </div>
                
                {/* Episode Info */}
                {episodes[selectedEpisode - 1] && (
                  <div style={{ marginTop: '16px', padding: '12px', backgroundColor: bgColor, borderRadius: '8px' }}>
                    <p style={{ color: textColor, fontWeight: 500, marginBottom: '4px' }}>
                      {episodes[selectedEpisode - 1].name}
                    </p>
                    <div style={{ display: 'flex', gap: '16px', color: mutedColor, fontSize: '13px' }}>
                      {episodes[selectedEpisode - 1].air_date && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Calendar style={{ width: '14px', height: '14px' }} />
                          {episodes[selectedEpisode - 1].air_date}
                        </span>
                      )}
                      {episodes[selectedEpisode - 1].runtime && (
                        <span>{episodes[selectedEpisode - 1].runtime} min</span>
                      )}
                    </div>
                    {episodes[selectedEpisode - 1].overview && (
                      <p style={{ color: mutedColor, fontSize: '13px', marginTop: '8px' }}>
                        {episodes[selectedEpisode - 1].overview}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Show Info */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
              {show.status && (
                <div style={{ backgroundColor: cardBg, padding: '16px', borderRadius: '8px' }}>
                  <p style={{ color: mutedColor, fontSize: '12px' }}>Status</p>
                  <p style={{ color: textColor, fontWeight: 500 }}>{show.status}</p>
                </div>
              )}
              {show.original_language && (
                <div style={{ backgroundColor: cardBg, padding: '16px', borderRadius: '8px' }}>
                  <p style={{ color: mutedColor, fontSize: '12px' }}>Language</p>
                  <p style={{ color: textColor, fontWeight: 500, textTransform: 'uppercase' }}>{show.original_language}</p>
                </div>
              )}
              {show.tagline && (
                <div style={{ backgroundColor: cardBg, padding: '16px', borderRadius: '8px', gridColumn: 'span 2' }}>
                  <p style={{ color: mutedColor, fontSize: '12px' }}>Tagline</p>
                  <p style={{ color: textColor, fontWeight: 500, fontStyle: 'italic' }}>{show.tagline}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Similar Shows */}
        {similar.length > 0 && (
          <section style={{ padding: '48px 0' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 700, color: textColor, marginBottom: '24px' }}>Similar Shows</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px' }}>
              {similar.slice(0, 10).map((item: any) => (
                <MovieCard key={item.id} movie={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default TVDetail;
