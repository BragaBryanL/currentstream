import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Play, Pause, Volume2, VolumeX, Maximize, Minimize, 
  Lock, Unlock, Settings, SkipForward, SkipBack,
  Subtitles, RotateCcw, PlayCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Subtitle {
  start: number;
  end: number;
  text: string;
}

interface VideoPlayerProps {
  src: string;
  poster?: string;
  title?: string;
  subtitles?: Subtitle[];
  movieId?: string;
  onProgress?: (time: number) => void;
  savedProgress?: number;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ 
  src, 
  poster,
  title = 'Movie',
  subtitles = [],
  movieId,
  onProgress,
  savedProgress = 0
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const hideControlsTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navigate = useNavigate();
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(false);
  const [currentSubtitle, setCurrentSubtitle] = useState<string>('');
  const [selectedQuality, setSelectedQuality] = useState('1080p');
  const [buffered, setBuffered] = useState(0);
  const [showSkipIntro, setShowSkipIntro] = useState(false);
  const [skipTime, setSkipTime] = useState(90);
  const [showResumeModal, setShowResumeModal] = useState(false);

  const qualities = ['1080p', '720p', '480p', '360p'];

  // Handle ESC key to go back to movie detail
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isLocked) {
          setIsLocked(false);
        } else if (movieId) {
          navigate(`/movie/${movieId}`);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLocked, movieId, navigate]);

  // Check for saved progress on mount
  useEffect(() => {
    if (savedProgress > 0 && savedProgress < 95) {
      setShowResumeModal(true);
    }
  }, [savedProgress]);

  // Reset subtitle when time changes
  useEffect(() => {
    if (subtitles.length > 0 && showSubtitles) {
      const subtitle = subtitles.find(
        s => currentTime >= s.start && currentTime <= s.end
      );
      setCurrentSubtitle(subtitle?.text || '');
    } else {
      setCurrentSubtitle('');
    }
  }, [currentTime, subtitles, showSubtitles]);

  // Auto-hide controls
  useEffect(() => {
    if (isPlaying && !isLocked) {
      hideControlsTimeout.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }
    return () => {
      if (hideControlsTimeout.current) {
        clearTimeout(hideControlsTimeout.current);
      }
    };
  }, [isPlaying, isLocked, showControls]);

  // Fullscreen change listener
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isLocked) {
        if (e.key === 'l' || e.key === 'L') {
          setIsLocked(false);
        }
        return;
      }

      switch (e.key) {
        case ' ':
        case 'k':
          e.preventDefault();
          togglePlay();
          break;
        case 'f':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 'm':
          e.preventDefault();
          toggleMute();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          handleSeek(-10);
          break;
        case 'ArrowRight':
          e.preventDefault();
          handleSeek(10);
          break;
        case 'ArrowUp':
          e.preventDefault();
          handleVolume(0.1);
          break;
        case 'ArrowDown':
          e.preventDefault();
          handleVolume(-0.1);
          break;
        case 'l':
          e.preventDefault();
          setIsLocked(true);
          break;
        case 'Escape':
          e.preventDefault();
          if (movieId) {
            navigate(`/movie/${movieId}`);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLocked, movieId, navigate]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    
    if (video.paused) {
      video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      containerRef.current.requestFullscreen();
    }
  }, []);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    
    video.muted = !isMuted;
    setIsMuted(!isMuted);
  }, [isMuted]);

  const handleSeek = useCallback((seconds: number) => {
    const video = videoRef.current;
    if (!video) return;
    
    video.currentTime = Math.max(0, Math.min(video.currentTime + seconds, duration));
  }, [duration]);

  const handleVolume = useCallback((change: number) => {
    const video = videoRef.current;
    if (!video) return;
    
    const newVolume = Math.max(0, Math.min(volume + change, 1));
    video.volume = newVolume;
    setVolume(newVolume);
    if (newVolume > 0 && isMuted) {
      setIsMuted(false);
      video.muted = false;
    }
  }, [volume, isMuted]);

  const handleProgressClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const video = videoRef.current;
    const progressBar = progressRef.current;
    if (!video || !progressBar) return;
    
    const rect = progressBar.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    video.currentTime = pos * duration;
  }, [duration]);

  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    
    setCurrentTime(video.currentTime);
    
    if (onProgress && movieId) {
      onProgress(video.currentTime);
    }
    
    if (video.currentTime >= 5 && video.currentTime < 5.5) {
      setShowSkipIntro(true);
      setTimeout(() => setShowSkipIntro(false), 5000);
    }
    
    if (video.buffered.length > 0) {
      const bufferedEnd = video.buffered.end(video.buffered.length - 1);
      setBuffered((bufferedEnd / video.duration) * 100);
    }
  }, [onProgress, movieId]);

  const formatTime = (time: number): string => {
    const hours = Math.floor(time / 3600);
    const minutes = Math.floor((time % 3600) / 60);
    const seconds = Math.floor(time % 60);
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const skipIntro = () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = skipTime;
    setShowSkipIntro(false);
  };

  const handleResume = (startFromBeginning: boolean) => {
    const video = videoRef.current;
    if (!video) return;
    
    if (startFromBeginning) {
      video.currentTime = 0;
    } else {
      video.currentTime = savedProgress;
    }
    setShowResumeModal(false);
    video.play();
    setIsPlaying(true);
  };

  const handleGoBack = () => {
    if (movieId) {
      navigate(`/movie/${movieId}`);
    }
  };

  return (
    <div 
      ref={containerRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: '#000',
        overflow: 'hidden',
        cursor: showControls || isLocked ? 'default' : 'none'
      }}
      onMouseMove={() => {
        if (!isLocked) setShowControls(true);
      }}
      onClick={(e) => {
        if (isLocked) return;
        if ((e.target as HTMLElement).closest('.video-controls')) return;
        togglePlay();
      }}
    >
      {/* Resume Modal */}
      {showResumeModal && (
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.9)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100
        }}>
          <div style={{
            backgroundColor: '#1a1a1a',
            borderRadius: '12px',
            padding: '32px',
            textAlign: 'center',
            maxWidth: '400px'
          }}>
            <h3 style={{ color: 'white', fontSize: '24px', marginBottom: '16px' }}>Continue Watching?</h3>
            <p style={{ color: '#9ca3af', marginBottom: '24px' }}>
              You were watching at {formatTime(savedProgress)}
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button 
                onClick={() => handleResume(true)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 24px',
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
              >
                <RotateCcw style={{ width: '16px', height: '16px' }} />
                Start Over
              </button>
              <button 
                onClick={() => handleResume(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 24px',
                  backgroundColor: '#dc2626',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
              >
                <PlayCircle style={{ width: '16px', height: '16px' }} />
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Video Element */}
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={() => {
          const video = videoRef.current;
          if (video) {
            setDuration(video.duration);
            if (!showResumeModal && savedProgress === 0) {
              video.play().then(() => setIsPlaying(true)).catch(() => {});
            }
          }
        }}
        onEnded={() => setIsPlaying(false)}
        onClick={(e) => {
          e.stopPropagation();
          if (!isLocked) togglePlay();
        }}
      />

      {/* Back Button */}
      {!isLocked && (
        <button
          onClick={handleGoBack}
          style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            zIndex: 50,
            backgroundColor: 'rgba(0,0,0,0.6)',
            border: 'none',
            padding: '10px 16px',
            borderRadius: '8px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: 'white'
          }}
        >
          ← Back (ESC)
        </button>
      )}

      {/* Subtitles */}
      {currentSubtitle && showSubtitles && (
        <div style={{
          position: 'absolute',
          bottom: '80px',
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: 'rgba(0,0,0,0.8)',
          color: 'white',
          padding: '8px 16px',
          borderRadius: '4px',
          fontSize: '18px'
        }}>
          {currentSubtitle}
        </div>
      )}

      {/* Skip Intro */}
      {showSkipIntro && !isLocked && (
        <button
          onClick={skipIntro}
          style={{
            position: 'absolute',
            bottom: '100px',
            right: '20px',
            backgroundColor: 'rgba(255,255,255,0.2)',
            color: 'white',
            border: '1px solid rgba(255,255,255,0.5)',
            padding: '8px 16px',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Skip Intro ({skipTime}s)
        </button>
      )}

      {/* Lock Overlay */}
      {isLocked && (
        <div style={{ position: 'absolute', top: '20px', right: '20px', zIndex: 100 }}>
          <button
            onClick={() => setIsLocked(false)}
            style={{
              backgroundColor: 'rgba(255,255,255,0.2)',
              border: 'none',
              padding: '10px',
              borderRadius: '50%',
              cursor: 'pointer'
            }}
          >
            <Unlock style={{ width: '20px', height: '20px', color: 'white' }} />
          </button>
        </div>
      )}

      {/* Controls */}
      {showControls && !isLocked && (
        <div 
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            background: 'linear-gradient(transparent, rgba(0,0,0,0.9))',
            padding: '40px 20px 20px'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Progress Bar */}
          <div 
            ref={progressRef}
            onClick={handleProgressClick}
            style={{
              width: '100%',
              height: '5px',
              backgroundColor: 'rgba(255,255,255,0.3)',
              borderRadius: '2px',
              cursor: 'pointer',
              marginBottom: '15px',
              position: 'relative'
            }}
          >
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              height: '100%',
              width: `${buffered}%`,
              backgroundColor: 'rgba(255,255,255,0.4)'
            }} />
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              height: '100%',
              width: `${(currentTime / duration) * 100}%`,
              backgroundColor: '#dc2626'
            }} />
          </div>

          {/* Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <button onClick={togglePlay} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                {isPlaying ? <Pause style={{ width: '32px', height: '32px', color: 'white' }} /> : <Play style={{ width: '32px', height: '32px', color: 'white' }} />}
              </button>
              <button onClick={() => handleSeek(-10)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                <SkipBack style={{ width: '24px', height: '24px', color: 'white' }} />
              </button>
              <button onClick={() => handleSeek(10)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                <SkipForward style={{ width: '24px', height: '24px', color: 'white' }} />
              </button>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button onClick={toggleMute} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                  {isMuted || volume === 0 ? <VolumeX style={{ width: '24px', height: '24px', color: 'white' }} /> : <Volume2 style={{ width: '24px', height: '24px', color: 'white' }} />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setVolume(val);
                    if (videoRef.current) {
                      videoRef.current.volume = val;
                      setIsMuted(val === 0);
                    }
                  }}
                  style={{ width: '80px', accentColor: '#dc2626' }}
                />
              </div>
              <span style={{ color: 'white', fontSize: '14px', fontFamily: 'monospace' }}>
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <button onClick={() => setShowSubtitles(!showSubtitles)} style={{ background: showSubtitles ? 'rgba(255,255,255,0.3)' : 'none', border: 'none', cursor: 'pointer', padding: '8px', borderRadius: '4px' }}>
                <Subtitles style={{ width: '24px', height: '24px', color: 'white' }} />
              </button>
              <button onClick={() => setIsLocked(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px' }}>
                <Lock style={{ width: '24px', height: '24px', color: 'white' }} />
              </button>
              <button onClick={toggleFullscreen} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px' }}>
                {isFullscreen ? <Minimize style={{ width: '24px', height: '24px', color: 'white' }} /> : <Maximize style={{ width: '24px', height: '24px', color: 'white' }} />}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;
