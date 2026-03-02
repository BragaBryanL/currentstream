import { Link } from 'react-router-dom';
import { Play, Star } from 'lucide-react';
import { getOptimizedImageUrl } from '../services/tmdb';
import React from 'react';
import { useTheme } from '../context/ThemeContext';

interface MovieCardProps {
  movie: any;
}

const MovieCard = ({ movie }: MovieCardProps): React.ReactElement => {
  const { theme } = useTheme();
  const title = movie.title || movie.name || 'Unknown';
  const posterPath = movie.poster_path;
  const rating = movie.vote_average?.toFixed(1) || '0.0';
  const year = movie.release_date?.split('-')[0] || movie.first_air_date?.split('-')[0] || 'N/A';
  const id = movie.id;
  
  const posterUrl = posterPath 
    ? getOptimizedImageUrl.poster(posterPath, 'w342') 
    : 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="342" height="513"%3E%3Crect fill="%23222" width="342" height="513"/%3E%3C/svg%3E';
  
const isTV = movie.media_type === 'tv' || movie.first_air_date !== undefined;
  // All cards go to detail page, then user clicks play to go to player
  const linkTo = isTV ? `/tv/${id}` : `/movie/${id}`;
  
  const cardBg = theme === 'dark' ? '#141414' : '#f5f5f5';
  const textColor = theme === 'dark' ? '#ffffff' : '#1a1a1a';
  const mutedColor = theme === 'dark' ? '#9ca3af' : '#6b7280';

  return (
    <Link 
      to={linkTo}
      style={{ 
        position: 'relative', 
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden', 
        borderRadius: '12px', 
        backgroundColor: cardBg, 
        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
        transform: 'scale(1)',
        height: '100%',
        minHeight: '280px',
        maxHeight: '320px',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'scale(1.08)';
        e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.4)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <div style={{ 
        position: 'relative', 
        overflow: 'hidden',
        flex: '1',
        minHeight: '0',
      }}>
        <img 
          src={posterUrl} 
          alt={title}
          style={{ 
            width: '100%', 
            height: '100%', 
            objectFit: 'cover',
            objectPosition: 'center',
            transition: 'transform 0.3s ease'
          }}
          loading="lazy"
          decoding="async"
        />
        
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.2) 50%, transparent 100%)', opacity: 0.6 }} />
        
        <div style={{ position: 'absolute', top: '8px', right: '8px', backgroundColor: '#dc2626', color: 'white', fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '4px' }}>
          HD
        </div>
        
        <div style={{ 
          position: 'absolute', 
          inset: 0, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          backgroundColor: 'rgba(0,0,0,0.5)',
          opacity: 0, 
          transition: 'opacity 0.3s ease' 
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.opacity = '1';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.opacity = '0';
        }}
        >
          <div style={{ 
            width: '56px', 
            height: '56px', 
            borderRadius: '50%', 
            backgroundColor: '#dc2626', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            transform: 'scale(1)',
            transition: 'transform 0.3s ease'
          }}>
            <Play style={{ width: '24px', height: '24px', color: 'white', fill: 'white', marginLeft: '2px' }} />
          </div>
        </div>
        
        <div style={{ position: 'absolute', bottom: '8px', left: '8px', display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', padding: '4px 8px', borderRadius: '4px' }}>
          <Star style={{ width: '12px', height: '12px', color: '#eab308', fill: '#eab308' }} />
          <span style={{ color: 'white', fontSize: '12px', fontWeight: 500 }}>{rating}</span>
        </div>
        
        {isTV && (
          <div style={{ position: 'absolute', top: '8px', left: '8px', backgroundColor: '#2563eb', color: 'white', fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '4px' }}>
            TV
          </div>
        )}
      </div>
      
      <div style={{ padding: '12px', backgroundColor: cardBg, flexShrink: 0 }}>
        <h3 style={{ 
          color: textColor, 
          fontWeight: 600, 
          fontSize: '13px', 
          overflow: 'hidden', 
          textOverflow: 'ellipsis', 
          whiteSpace: 'nowrap', 
          marginBottom: '4px' 
        }}>
          {title}
        </h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: mutedColor, fontSize: '12px' }}>
          <span>{year}</span>
          {isTV && <span style={{ color: '#3b82f6' }}>TV Series</span>}
        </div>
      </div>
    </Link>
  );
};

export default MovieCard;
