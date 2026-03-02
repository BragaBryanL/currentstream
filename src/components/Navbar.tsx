import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Film, Menu, X, Loader2, Sun, Moon, Heart, Tv } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { searchMovies as searchMoviesAPI, getOptimizedImageUrl } from '../services/tmdb';
import { useTheme } from '../context/ThemeContext';
import { useWatchlist } from '../context/WatchlistContext';

const GENRES = [
  { id: 28, name: 'Action', type: 'movie' },
  { id: 16, name: 'Anime', type: 'movie' },
  { id: 35, name: 'Comedy', type: 'movie' },
  { id: 27, name: 'Horror', type: 'movie' },
  { id: 878, name: 'Sci-Fi', type: 'movie' },
];

const Navbar = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const searchRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { watchlist } = useWatchlist();

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.trim().length >= 2) {
        setLoading(true);
        try {
          const results = await searchMoviesAPI(searchQuery, 1);
          setSuggestions(results.slice(0, 5));
          setShowSuggestions(true);
        } catch (error) {
          console.error('Search error:', error);
        } finally {
          setLoading(false);
        }
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (movie: any) => {
    const isTV = movie.media_type === 'tv' || movie.first_air_date !== undefined;
    navigate(isTV ? `/tv/${movie.id}` : `/movie/${movie.id}`);
    setSearchQuery('');
    setShowSuggestions(false);
  };

  const isGenreActive = (genreId: number, type: string) => {
    if (type === 'tv') return location.pathname === `/tv-genre/${genreId}`;
    return location.pathname === `/genre/${genreId}`;
  };

  const navBg = theme === 'dark' ? '#050505' : '#ffffff';
  const navBorder = theme === 'dark' ? '#1f1f1f' : '#e5e5e5';
  const inputBg = theme === 'dark' ? '#141414' : '#f5f5f5';
  const textColor = theme === 'dark' ? '#ffffff' : '#1a1a1a';

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-sm border-b" 
         style={{ backgroundColor: navBg, borderColor: navBorder }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <Film className="w-8 h-8 text-red-600 group-hover:scale-110 transition-transform" />
            <span className="text-xl font-bold" style={{ color: textColor }}>CurrentStream</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            <Link to="/" className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${location.pathname === '/' ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white'}`}>Home</Link>
            <Link to="/search" className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${location.pathname === '/search' ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white'}`}>Movies</Link>
            {GENRES.map((genre) => (
              <Link key={`movie-${genre.id}`} to={`/genre/${genre.id}`} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isGenreActive(genre.id, genre.type) ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white'}`}>{genre.name}</Link>
            ))}
            <Link to="/tv-genre/10766" className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1 ${location.pathname.startsWith('/tv-genre') ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white'}`}>
              <Tv className="w-4 h-4" />TV Shows
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/watchlist" className="relative p-2 text-gray-400 hover:text-white transition-colors">
              <Heart className="w-5 h-5" />
              {watchlist.length > 0 && <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">{watchlist.length > 9 ? '9+' : watchlist.length}</span>}
            </Link>
            <button onClick={toggleTheme} className="p-2 text-gray-400 hover:text-white transition-colors" aria-label="Toggle theme">
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <div className="relative" ref={searchRef}>
              <form onSubmit={handleSearch} className="hidden md:flex items-center">
                <div className="relative">
                  <input type="text" placeholder="Search movies..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onFocus={() => searchQuery.length >= 2 && setShowSuggestions(true)}
                    className="w-64 rounded-full px-4 py-2 pl-10 text-sm placeholder-gray-500 focus:outline-none focus:border-red-600 transition-colors"
                    style={{ backgroundColor: inputBg, color: textColor, border: `1px solid ${navBorder}` }} />
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  {loading && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 animate-spin" />}
                </div>
              </form>
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute top-full right-0 mt-2 w-80 rounded-lg shadow-xl border overflow-hidden" style={{ backgroundColor: inputBg, borderColor: navBorder }}>
                  {suggestions.map((movie) => (
                    <div key={movie.id} onClick={() => handleSuggestionClick(movie)} className="flex items-center gap-3 p-3 cursor-pointer transition-colors" style={{ backgroundColor: 'transparent' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = navBorder} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                      <img src={movie.poster_path ? getOptimizedImageUrl.poster(movie.poster_path, 'w92') : 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="46" height="69"%3E%3Crect fill="%23222" width="46" height="69"/%3E%3C/svg%3E'} alt={movie.title} className="w-10 h-14 object-cover rounded" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate" style={{ color: textColor }}>{movie.title || movie.name}</p>
                        <p className="text-gray-400 text-xs">{movie.release_date?.split('-')[0] || movie.first_air_date?.split('-')[0] || 'N/A'}{movie.vote_average && ` • ${movie.vote_average.toFixed(1)}`}</p>
                      </div>
                    </div>
                  ))}
                  <div onClick={(e) => { e.preventDefault(); navigate(`/search?q=${encodeURIComponent(searchQuery)}`); setShowSuggestions(false); }} className="p-3 text-red-500 text-sm font-medium text-center cursor-pointer hover:bg-red-600 hover:text-white transition-colors">View all results</div>
                </div>
              )}
            </div>
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden text-gray-400 hover:text-white">{isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}</button>
          </div>
        </div>
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t" style={{ borderColor: navBorder }}>
            <form onSubmit={handleSearch} className="mb-4">
              <div className="relative">
                <input type="text" placeholder="Search movies..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full rounded-full px-4 py-2 pl-10 text-sm placeholder-gray-500 focus:outline-none focus:border-red-600" style={{ backgroundColor: inputBg, color: textColor, border: `1px solid ${navBorder}` }} />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              </div>
            </form>
            <div className="flex flex-col gap-1">
<Link to="/" className={`px-4 py-3 rounded-lg text-sm font-medium transition-colors ${location.pathname === '/' ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white'}`} onClick={() => setIsMenuOpen(false)}>Home</Link>
              <Link to="/search" className={`px-4 py-3 rounded-lg text-sm font-medium transition-colors ${location.pathname === '/search' ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white'}`} onClick={() => setIsMenuOpen(false)}>Movies</Link>
              <Link to="/tv-genre/10766" className={`px-4 py-3 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${location.pathname.startsWith('/tv-genre') ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white'}`} onClick={() => setIsMenuOpen(false)}><Tv className="w-4 h-4" />TV Shows</Link>
              {GENRES.map((genre) => (<Link key={`mobile-movie-${genre.id}`} to={`/genre/${genre.id}`} className={`px-4 py-3 rounded-lg text-sm font-medium transition-colors ${isGenreActive(genre.id, genre.type) ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white'}`} onClick={() => setIsMenuOpen(false)}>{genre.name}</Link>))}
              <div className="flex items-center gap-2 px-4 py-3">
                <button onClick={toggleTheme} className="flex items-center gap-2 text-gray-400 hover:text-white text-sm font-medium">
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
