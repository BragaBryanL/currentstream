import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { ArrowLeft, Star, Calendar, Clock, Play, ChevronRight, Info, Share2, Download, Settings, X, Tv, Film, Monitor, Lock, Unlock } from 'lucide-react';
import VideoPlayer from '../components/VideoPlayer';
import { getMovieDetails, getMovieCredits, getSimilarMovies, getTVDetails, getSeasonEpisodes } from '../services/tmdb';
import MovieCard from '../components/MovieCard';
import { useTheme } from '../context/ThemeContext';

interface Subtitle {
  start: number;
  end: number;
  text: string;
}

const sampleSubtitles: Subtitle[] = [
  { start: 0, end: 5, text: 'In a world where technology has advanced beyond imagination...' },
  { start: 5, end: 10, text: 'One man must face his greatest fear to save everyone he loves.' },
  { start: 10, end: 15, text: 'The journey begins now.' },
];

// VidSrc - Movie & TV Streaming
const getVidSrcUrl = (tmdbId: string) => `https://vidsrc.net/embed/movie/${tmdbId}`;
const getVidSrcTVUrl = (tmdbId: string, season: number, episode: number) => 
  `https://vidsrc.net/embed/tv/${tmdbId}/${season}/${episode}`;

// VidLink - Streaming
const getVidLinkUrl = (tmdbId: string) => `https://vidlink.org/embed/${tmdbId}`;
const getVidLinkTVUrl = (tmdbId: string, season: number, episode: number) => 
  `https://vidlink.org/embed/tv/${tmdbId}/${season}/${episode}`;

// Autoembed - Streaming
const getAutoEmbedUrl = (tmdbId: string) => `https://autoembed.co/embedmovie/${tmdbId}`;
const getAutoEmbedTVUrl = (tmdbId: string, season: number, episode: number) => 
  `https://autoembed.co/embedtv/${tmdbId}/${season}/${episode}`;

// FileMoon - Streaming
const getFilemoonUrl = (tmdbId: string) => `https://filemoon.in/e/${tmdbId}`;
const getFilemoonTVUrl = (tmdbId: string, season: number, episode: number) => 
  `https://filemoon.in/e/${tmdbId}-${season}-${episode}`;

const DEMO_VIDEO_URL = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

// Streaming source options
const STREAM_SOURCES = [
  { id: 'vidsrc', name: 'VidSrc', description: 'Most reliable' },
  { id: 'vidlink', name: 'VidLink', description: 'Good quality' },
  { id: 'autoembed', name: 'AutoEmbed', description: 'Backup source' },
  { id: 'filemoon', name: 'FileMoon', description: 'Fast streaming' },
];

const Player = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { theme } = useTheme();
  
  const searchParams = new URLSearchParams(location.search);
  const mediaType = searchParams.get('type') || 'movie';
  const isTVShow = mediaType === 'tv';
  const urlSeason = searchParams.get('season');
  const urlEpisode = searchParams.get('episode');
  
  const [movie, setMovie] = useState<any>(null);
  const [credits, setCredits] = useState<any>(null);
  const [similarMovies, setSimilarMovies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdToggle, setShowAdToggle] = useState(false);
  const [adsEnabled, setAdsEnabled] = useState(true);
  const [selectedSource, setSelectedSource] = useState('vidsrc');
  const [showSourceMenu, setShowSourceMenu] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  
  const [seasons, setSeasons] = useState<any[]>([]);
  const [episodes, setEpisodes] = useState<any[]>([]);
  const [selectedSeason, setSelectedSeason] = useState<number>(urlSeason ? parseInt(urlSeason) : 1);
  const [selectedEpisode, setSelectedEpisode] = useState<number>(urlEpisode ? parseInt(urlEpisode) : 1);

  const bgColor = theme === 'dark' ? '#0a0a0a' : '#ffffff';
  const textColor = theme === 'dark' ? '#ffffff' : '#1a1a1a';
  const cardBg = theme === 'dark' ? '#141414' : '#f5f5f5';
  const mutedColor = theme === 'dark' ? '#9ca3af' : '#6b7280';

  const getStreamUrl = () => {
    if (!id) return DEMO_VIDEO_URL;
    if (!adsEnabled) return DEMO_VIDEO_URL;
    
    if (isTVShow) {
      switch (selectedSource) {
        case 'vidlink':
          return getVidLinkTVUrl(id, selectedSeason, selectedEpisode);
        case 'autoembed':
          return getAutoEmbedTVUrl(id, selectedSeason, selectedEpisode);
        case 'filemoon':
          return getFilemoonTVUrl(id, selectedSeason, selectedEpisode);
        case 'vidsrc':
        default:
          return getVidSrcTVUrl(id, selectedSeason, selectedEpisode);
      }
    }
    
    switch (selectedSource) {
      case 'vidlink':
        return getVidLinkUrl(id);
      case 'autoembed':
        return getAutoEmbedUrl(id);
      case 'filemoon':
        return getFilemoonUrl(id);
      case 'vidsrc':
      default:
        return getVidSrcUrl(id);
    }
  };

  const streamUrl = getStreamUrl();
  const isExternalEmbed = adsEnabled;

  useEffect(() => {
    const fetchTVData = async () => {
      if (!id || !isTVShow) return;
      try {
        const tvData = await getTVDetails(id);
        setMovie(tvData);
        
        if (tvData.seasons) {
          const validSeasons = tvData.seasons.filter((s: any) => s.season_number > 0);
          setSeasons(validSeasons);
          
          const seasonNum = urlSeason ? parseInt(urlSeason) : (validSeasons[0]?.season_number || 1);
          setSelectedSeason(seasonNum);
          
          const episodesData = await getSeasonEpisodes(id, seasonNum);
          setEpisodes(episodesData.episodes || []);
          
          const epNum = urlEpisode ? parseInt(urlEpisode) : 1;
          setSelectedEpisode(epNum);
        }
      } catch (error) {
        console.error('Error fetching TV data:', error);
      }
    };
    
    if (isTVShow) {
      fetchTVData();
    }
  }, [id, isTVShow, urlSeason, urlEpisode]);

  useEffect(() => {
    const fetchEpisodes = async () => {
      if (!id || !isTVShow) return;
      try {
        const episodesData = await getSeasonEpisodes(id, selectedSeason);
        setEpisodes(episodesData.episodes || []);
        if (episodesData.episodes && episodesData.episodes.length > 0 && !urlEpisode) {
          setSelectedEpisode(1);
        }
      } catch (error) {
        console.error('Error fetching episodes:', error);
      }
    };
    
    if (isTVShow && selectedSeason && !urlSeason) {
      fetchEpisodes();
    }
  }, [id, isTVShow, selectedSeason]);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      try {
        setLoading(true);
        
        if (isTVShow) {
          const [tvData, similarData] = await Promise.all([
            getTVDetails(id),
            getSimilarMovies(id)
          ]);
          setMovie(tvData);
          setSimilarMovies(similarData.slice(0, 10));
        } else {
          const [movieData, creditsData, similarData] = await Promise.all([
            getMovieDetails(id),
            getMovieCredits(id),
            getSimilarMovies(id)
          ]);
          setMovie(movieData);
          setCredits(creditsData);
          setSimilarMovies(similarData.slice(0, 10));
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isLocked) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isLocked]);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: '48px', height: '48px', border: '4px solid #333', borderTopColor: '#dc2626', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  if (!movie) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: bgColor, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: textColor }}>Content not found</p>
      </div>
    );
  }

  const cast = credits?.cast?.slice(0, 6);
  const currentSource = STREAM_SOURCES.find(s => s.id === selectedSource);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#000' }}>
      {/* Top Controls Bar */}
      <div style={{ 
        position: 'fixed', 
        top: 0, 
        left: 0, 
        right: 0, 
        zIndex: 1001,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '12px 20px',
        backgroundColor: 'rgba(0,0,0,0.8)',
        backdropFilter: 'blur(4px)'
      }}>
        <button
          onClick={() => {
            if (isLocked) {
              alert('Screen is locked. Click the lock icon to unlock first.');
              return;
            }
            navigate(-1);
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'transparent',
            color: 'white',
            border: 'none',
            cursor: isLocked ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            opacity: isLocked ? 0.5 : 1
          }}
        >
          <ArrowLeft style={{ width: '20px', height: '20px' }} />
          Back
        </button>

        <div style={{ position: 'relative' }}>
          <button
            onClick={() => !isLocked && setShowSourceMenu(!showSourceMenu)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: '#dc2626',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: isLocked ? 'not-allowed' : 'pointer',
              fontSize: '13px',
              fontWeight: 600,
              opacity: isLocked ? 0.7 : 1
            }}
          >
            <Monitor style={{ width: '16px', height: '16px' }} />
            Source: {currentSource?.name}
          </button>
          
          {showSourceMenu && !isLocked && (
            <div style={{
              position: 'absolute',
              top: '100%',
              right: 0,
              marginTop: '8px',
              backgroundColor: 'rgba(0,0,0,0.95)',
              borderRadius: '8px',
              padding: '8px',
              minWidth: '180px',
              border: '1px solid rgba(255,255,255,0.1)'
            }}>
              {STREAM_SOURCES.map(source => (
                <button
                  key={source.id}
                  onClick={() => {
                    setSelectedSource(source.id);
                    setShowSourceMenu(false);
                  }}
                  style={{
                    display: 'block',
                    width: '100%',
                    padding: '10px 12px',
                    backgroundColor: selectedSource === source.id ? '#dc2626' : 'transparent',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    marginBottom: '4px'
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: '13px' }}>{source.name}</div>
                  <div style={{ fontSize: '11px', opacity: 0.7 }}>{source.description}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button
            onClick={() => setIsLocked(!isLocked)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: isLocked ? '#dc2626' : 'rgba(255,255,255,0.1)',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
            title={isLocked ? 'Click to unlock' : 'Click to lock screen'}
          >
            {isLocked ? <Lock style={{ width: '18px', height: '18px' }} /> : <Unlock style={{ width: '18px', height: '18px' }} />}
            {isLocked ? 'Locked' : 'Lock'}
          </button>

          <button
            onClick={() => !isLocked && setShowAdToggle(!showAdToggle)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: 'transparent',
              color: 'white',
              border: 'none',
              cursor: isLocked ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              opacity: isLocked ? 0.5 : 1
            }}
          >
            <Settings style={{ width: '20px', height: '20px' }} />
          </button>
        </div>
      </div>

      {showAdToggle && !isLocked && (
        <div style={{
          position: 'fixed',
          top: '70px',
          right: '20px',
          zIndex: 1002,
          backgroundColor: 'rgba(0,0,0,0.95)',
          borderRadius: '12px',
          padding: '20px',
          minWidth: '250px',
          border: '1px solid rgba(255,255,255,0.1)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ color: 'white', fontSize: '16px', fontWeight: 600 }}>Player Settings</h3>
            <button onClick={() => setShowAdToggle(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
              <X style={{ width: '20px', height: '20px', color: 'white' }} />
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ color: '#ccc', fontSize: '14px' }}>Advertisements</span>
            <button
              onClick={() => setAdsEnabled(!adsEnabled)}
              style={{
                width: '50px',
                height: '26px',
                borderRadius: '13px',
                backgroundColor: adsEnabled ? '#dc2626' : '#4b5563',
                border: 'none',
                cursor: 'pointer',
                position: 'relative',
                transition: 'background-color 0.3s'
              }}
            >
              <div style={{
                width: '22px',
                height: '22px',
                borderRadius: '50%',
                backgroundColor: 'white',
                position: 'absolute',
                top: '2px',
                left: adsEnabled ? '26px' : '2px',
                transition: 'left 0.3s'
              }} />
            </button>
          </div>
          <p style={{ color: '#888', fontSize: '12px', marginTop: '8px' }}>
            {adsEnabled ? 'Streaming with ads (free)' : 'Ad-free mode (demo video)'}
          </p>
        </div>
      )}

      {isTVShow && seasons.length > 0 && (
        <div style={{
          position: 'fixed',
          top: '70px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 1001,
          display: 'flex',
          gap: '12px',
          backgroundColor: 'rgba(0,0,0,0.9)',
          padding: '12px 20px',
          borderRadius: '12px',
          alignItems: 'center',
          opacity: isLocked ? 0.7 : 1,
          pointerEvents: isLocked ? 'none' : 'auto'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Tv style={{ width: '20px', height: '20px', color: '#dc2626' }} />
            <select
              value={selectedSeason}
              onChange={(e) => setSelectedSeason(Number(e.target.value))}
              style={{
                backgroundColor: '#1a1a1a',
                color: 'white',
                border: '1px solid #333',
                padding: '8px 12px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              {seasons.map((season: any) => (
                <option key={season.id} value={season.season_number}>
                  Season {season.season_number}
                </option>
              ))}
            </select>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: '#888', fontSize: '14px' }}>Episode:</span>
            <select
              value={selectedEpisode}
              onChange={(e) => setSelectedEpisode(Number(e.target.value))}
              style={{
                backgroundColor: '#1a1a1a',
                color: 'white',
                border: '1px solid #333',
                padding: '8px 12px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                minWidth: '80px'
              }}
            >
              {episodes.map((episode: any) => (
                <option key={episode.id} value={episode.episode_number}>
                  {episode.episode_number}
                </option>
              ))}
            </select>
          </div>
          
          {episodes[selectedEpisode - 1] && (
            <span style={{ color: '#ccc', fontSize: '13px', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {episodes[selectedEpisode - 1].name}
            </span>
          )}
        </div>
      )}

      {isLocked && (
        <div style={{
          position: 'fixed',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 1002,
          backgroundColor: 'rgba(220, 38, 38, 0.9)',
          color: 'white',
          padding: '8px 20px',
          borderRadius: '20px',
          fontSize: '13px',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <Lock style={{ width: '16px', height: '16px' }} />
          Screen Locked - Click Unlock to exit
        </div>
      )}

      <div style={{ 
        position: 'fixed', 
        top: 0, 
        left: 0, 
        right: 0, 
        bottom: 0,
        backgroundColor: '#000'
      }}>
        {isExternalEmbed ? (
          <iframe
            src={streamUrl}
            style={{ 
              width: '100%', 
              height: '100%', 
              border: 'none',
              position: 'absolute',
              top: 0,
              left: 0
            }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            title="Video Player"
          />
        ) : (
          <VideoPlayer
            src={streamUrl}
            poster={`https://image.tmdb.org/t/p/original${movie.backdrop_path || movie.poster_path}`}
            title={movie.title || movie.name}
            subtitles={sampleSubtitles}
            movieId={id || ''}
          />
        )}
      </div>

      <div style={{ backgroundColor: bgColor, padding: '40px 0', marginTop: '100vh', opacity: isLocked ? 0.3 : 1, pointerEvents: isLocked ? 'none' : 'auto' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              {isTVShow ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#dc2626', color: 'white', padding: '4px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: 600 }}>
                  <Tv style={{ width: '14px', height: '14px' }} /> TV Series
                </span>
              ) : (
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#2563eb', color: 'white', padding: '4px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: 600 }}>
                  <Film style={{ width: '14px', height: '14px' }} /> Movie
                </span>
              )}
            </div>
            <h1 style={{ fontSize: '36px', fontWeight: 700, color: textColor, marginBottom: '12px' }}>
              {movie.title || movie.name}
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', color: mutedColor, fontSize: '14px' }}>
              {movie.release_date && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Calendar style={{ width: '16px', height: '16px' }} />
                  {movie.release_date.split('-')[0]}
                </span>
              )}
              {movie.runtime && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Clock style={{ width: '16px', height: '16px' }} />
                  {movie.runtime} min
                </span>
              )}
              {movie.number_of_seasons && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Tv style={{ width: '16px', height: '16px' }} />
                  {movie.number_of_seasons} Seasons
                </span>
              )}
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Star style={{ width: '16px', height: '16px', color: '#eab308', fill: '#eab308' }} />
                {movie.vote_average?.toFixed(1)}
              </span>
              <span style={{ backgroundColor: '#dc2626', color: 'white', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 600 }}>
                HD
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginBottom: '32px', flexWrap: 'wrap' }}>
            <Link
              to={`/${mediaType}/${id}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#dc2626',
                color: 'white',
                padding: '12px 24px',
                borderRadius: '8px',
                textDecoration: 'none',
                fontWeight: 600
              }}
            >
              <Info style={{ width: '20px', height: '20px' }} />
              Info
            </Link>
            <button style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: cardBg,
              color: textColor,
              padding: '12px 24px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 500
            }}>
              <Share2 style={{ width: '20px', height: '20px' }} />
              Share
            </button>
            <button style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: cardBg,
              color: textColor,
              padding: '12px 24px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 500
            }}>
              <Download style={{ width: '20px', height: '20px' }} />
              Download
            </button>
          </div>

          <div style={{ marginBottom: '40px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 600, color: textColor, marginBottom: '12px' }}>Synopsis</h2>
            <p style={{ color: mutedColor, lineHeight: 1.6 }}>{movie.overview}</p>
          </div>

          {cast && cast.length > 0 && (
            <div style={{ marginBottom: '40px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 600, color: textColor, marginBottom: '16px' }}>Cast</h2>
              <div style={{ display: 'flex', gap: '16px', overflowX: 'auto', paddingBottom: '8px' }}>
                {cast.map((actor: any) => (
                  <div key={actor.id} style={{ minWidth: '100px', textAlign: 'center' }}>
                    <div style={{
                      width: '80px',
                      height: '80px',
                      borderRadius: '50%',
                      backgroundColor: cardBg,
                      margin: '0 auto 8px',
                      overflow: 'hidden'
                    }}>
                      {actor.profile_path ? (
                        <img
                          src={`https://image.tmdb.org/t/p/w185${actor.profile_path}`}
                          alt={actor.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: mutedColor }}>
                          {actor.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <p style={{ color: textColor, fontSize: '12px', fontWeight: 500 }}>{actor.name}</p>
                    <p style={{ color: mutedColor, fontSize: '11px' }}>{actor.character}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {similarMovies.length > 0 && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <h2 style={{ fontSize: '20px', fontWeight: 600, color: textColor }}>Similar</h2>
                <Link to="/movies" style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#dc2626', textDecoration: 'none', fontSize: '14px' }}>
                  View All <ChevronRight style={{ width: '16px', height: '16px' }} />
                </Link>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px' }}>
                {similarMovies.slice(0, 5).map((simMovie: any) => (
                  <MovieCard key={simMovie.id} movie={simMovie} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Player;
