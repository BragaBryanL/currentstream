import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { Search as SearchIcon, X, Loader2, ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react';
import MovieCard from '../components/MovieCard';
import { 
  searchMovies as searchMoviesAPI, 
  searchTV,
  getGenres, 
  getPopularMovies, 
  getMoviesByGenre,
  getFilteredMovies,
  getAvailableYears,
  getAvailableLanguages,
  genreSlugMap
} from '../services/tmdb';
import { useTheme } from '../context/ThemeContext';

// Infinite scroll hook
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

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { theme } = useTheme();
  
  const bgColor = theme === 'dark' ? '#0a0a0a' : '#ffffff';
  const textColor = theme === 'dark' ? '#ffffff' : '#1a1a1a';
  const cardBg = theme === 'dark' ? '#141414' : '#f5f5f5';
  const inputBg = theme === 'dark' ? '#1f1f1f' : '#f0f0f0';
  const borderColor = theme === 'dark' ? '#333333' : '#e0e0e0';
  const mutedColor = theme === 'dark' ? '#9ca3af' : '#6b7280';
  
  const query = searchParams.get('q') || '';
  const [searchQuery, setSearchQuery] = useState(query);
  const [results, setResults] = useState<any[]>([]);
  const [genres, setGenres] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [searchType, setSearchType] = useState<'movies' | 'genre'>('movies');
  
  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [selectedYear, setSelectedYear] = useState<number | ''>('');
  const [selectedRating, setSelectedRating] = useState<number | ''>('');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('');
  const [sortBy, setSortBy] = useState('popularity.desc');
  
  const MOVIES_PER_PAGE = 20;
  const years = getAvailableYears();
  const languages = getAvailableLanguages();

  // Check if query is a genre name (including Anime)
  const isGenreSearch = (q: string): number | null => {
    const lowerQ = q.toLowerCase().trim();
    if (genreSlugMap[lowerQ]) {
      return genreSlugMap[lowerQ];
    }
    const matchedGenre = genres.find(g => 
      g.name.toLowerCase() === lowerQ || 
      (lowerQ === 'anime' && g.name.toLowerCase() === 'animation')
    );
    return matchedGenre ? matchedGenre.id : null;
  };

  const fetchMovies = async (pageNum: number, append: boolean = false) => {
    try {
      let newMovies: any[] = [];
      
      if (query) {
        const genreId = isGenreSearch(query);
        if (genreId) {
          newMovies = await getMoviesByGenre(genreId, pageNum);
        } else {
          const [movieResults, tvResults] = await Promise.all([
            searchMoviesAPI(query, pageNum),
            searchTV(query, pageNum)
          ]);
          newMovies = [...movieResults, ...tvResults];
        }
      } else if (selectedYear || selectedRating || selectedLanguage || sortBy !== 'popularity.desc') {
        newMovies = await getFilteredMovies({
          year: selectedYear || undefined,
          rating: selectedRating || undefined,
          language: selectedLanguage || undefined,
          sortBy,
          page: pageNum
        });
      } else {
        newMovies = await getPopularMovies(pageNum);
      }
      
      if (append) {
        const existingIds = new Set(results.map(m => m.id));
        const uniqueNewMovies = newMovies.filter(m => !existingIds.has(m.id));
        setResults(prev => [...prev, ...uniqueNewMovies]);
        setHasMore(uniqueNewMovies.length >= MOVIES_PER_PAGE);
      } else {
        setResults(newMovies);
        setHasMore(newMovies.length >= MOVIES_PER_PAGE);
      }
    } catch (error) {
      console.error('Error fetching movies:', error);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setPage(1);
      setHasMore(true);
      
      try {
        const genresData = await getGenres();
        setGenres(genresData);
        
        if (!query) {
          setSearchType('movies');
          if (selectedYear || selectedRating || selectedLanguage || sortBy !== 'popularity.desc') {
            await getFilteredMovies({
              year: selectedYear || undefined,
              rating: selectedRating || undefined,
              language: selectedLanguage || undefined,
              sortBy,
              page: 1
            }).then(setResults);
          } else {
            const popularMovies = await getPopularMovies(1);
            setResults(popularMovies);
          }
        } else {
          const genreId = isGenreSearch(query);
          
          if (genreId) {
            setSearchType('genre');
            navigate(`/genre/${genreId}`);
            return;
          } else {
            const [movieResults, tvResults] = await Promise.all([
              searchMoviesAPI(query, 1),
              searchTV(query, 1)
            ]);
            setResults([...movieResults, ...tvResults]);
            setSearchType('movies');
          }
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [query, selectedYear, selectedRating, selectedLanguage, sortBy]);

  const loadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    const nextPage = page + 1;
    await fetchMovies(nextPage, true);
    setPage(nextPage);
    setLoadingMore(false);
  };

  const showLess = async () => {
    setPage(1);
    setHasMore(true);
    await fetchMovies(1, false);
    setPage(1);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchParams({ q: searchQuery.trim() });
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchParams({});
  };

  const clearFilters = () => {
    setSelectedYear('');
    setSelectedRating('');
    setSelectedLanguage('');
    setSortBy('popularity.desc');
  };

  const applyFilters = () => {
    setPage(1);
    fetchMovies(1, false);
  };

  const lastElementRef = useInfiniteScroll(loadMore, hasMore && !loadingMore);

  const getGenreSuggestions = () => {
    if (!searchQuery.trim() || genres.length === 0) return [];
    const lowerQuery = searchQuery.toLowerCase();
    return genres
      .filter(g => 
        g.name.toLowerCase().includes(lowerQuery) ||
        (lowerQuery === 'anime' && g.name.toLowerCase() === 'animation')
      )
      .slice(0, 5);
  };

  const genreSuggestions = getGenreSuggestions();
  const hasActiveFilters = selectedYear || selectedRating || selectedLanguage || sortBy !== 'popularity.desc';

  return (
    <div style={{ minHeight: '100vh', backgroundColor: bgColor, paddingTop: '96px', paddingBottom: '48px' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '30px', fontWeight: 700, color: textColor, marginBottom: '24px' }}>Search Movies & TV Shows</h1>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <form onSubmit={handleSearch} style={{ position: 'relative', flex: 1 }}>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ position: 'relative', flex: 1, maxWidth: '560px' }}>
                  <input
                    type="text"
                    placeholder="Search by title, actor, or genre..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{
                      width: '100%',
                      backgroundColor: inputBg,
                      border: `1px solid ${borderColor}`,
                      borderRadius: '9999px',
                      padding: '16px 16px 16px 48px',
                      color: textColor,
                      outline: 'none',
                      transition: 'border-color 0.2s'
                    }}
                  />
                  <SearchIcon style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', width: '20px', height: '20px', color: mutedColor }} />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={clearSearch}
                      style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      <X style={{ width: '20px', height: '20px', color: mutedColor }} />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  style={{ backgroundColor: '#dc2626', color: 'white', padding: '16px 32px', borderRadius: '9999px', fontWeight: 600, border: 'none', cursor: 'pointer' }}
                >
                  Search
                </button>
              </div>
              
              {genreSuggestions.length > 0 && (
                <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '8px', marginLeft: '0px', maxWidth: '560px', zIndex: 50, backgroundColor: cardBg, borderRadius: '8px', border: `1px solid ${borderColor}`, overflow: 'hidden' }}>
                  <p style={{ color: mutedColor, fontSize: '12px', padding: '8px 16px', borderBottom: `1px solid ${borderColor}` }}>Genres</p>
                  {genreSuggestions.map((genre) => (
                    <Link
                      key={genre.id}
                      to={`/genre/${genre.id}`}
                      style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', cursor: 'pointer', textDecoration: 'none' }}
                      onClick={() => setSearchQuery('')}
                    >
                      <span style={{ color: textColor }}>{genre.name}</span>
                    </Link>
                  ))}
                </div>
              )}
            </form>
            
            <button
              onClick={() => setShowFilters(!showFilters)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '16px 24px',
                borderRadius: '9999px',
                fontWeight: 600,
                cursor: 'pointer',
                border: 'none',
                backgroundColor: showFilters || hasActiveFilters ? '#dc2626' : cardBg,
                color: showFilters || hasActiveFilters ? 'white' : mutedColor
              }}
            >
              <SlidersHorizontal style={{ width: '20px', height: '20px' }} />
              Filters
              {hasActiveFilters && (
                <span style={{ backgroundColor: 'white', color: '#dc2626', fontSize: '12px', padding: '2px 8px', borderRadius: '9999px' }}>
                  Active
                </span>
              )}
            </button>
          </div>
          
          {/* Filters Panel */}
          {showFilters && (
            <div style={{ marginTop: '16px', padding: '24px', backgroundColor: cardBg, borderRadius: '12px', border: `1px solid ${borderColor}` }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                {/* Year Filter */}
                <div>
                  <label style={{ color: mutedColor, fontSize: '14px', marginBottom: '8px', display: 'block' }}>Year</label>
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value ? Number(e.target.value) : '')}
                    style={{ width: '100%', backgroundColor: inputBg, border: `1px solid ${borderColor}`, borderRadius: '8px', padding: '8px 16px', color: textColor }}
                  >
                    <option value="">All Years</option>
                    {years.slice(0, 50).map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
                
                {/* Rating Filter */}
                <div>
                  <label style={{ color: mutedColor, fontSize: '14px', marginBottom: '8px', display: 'block' }}>Minimum Rating</label>
                  <select
                    value={selectedRating}
                    onChange={(e) => setSelectedRating(e.target.value ? Number(e.target.value) : '')}
                    style={{ width: '100%', backgroundColor: inputBg, border: `1px solid ${borderColor}`, borderRadius: '8px', padding: '8px 16px', color: textColor }}
                  >
                    <option value="">Any Rating</option>
                    <option value="9">9+ (Excellent)</option>
                    <option value="8">8+ (Great)</option>
                    <option value="7">7+ (Good)</option>
                    <option value="6">6+ (Above Average)</option>
                    <option value="5">5+ (Average)</option>
                  </select>
                </div>
                
                {/* Language Filter */}
                <div>
                  <label style={{ color: mutedColor, fontSize: '14px', marginBottom: '8px', display: 'block' }}>Language</label>
                  <select
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    style={{ width: '100%', backgroundColor: inputBg, border: `1px solid ${borderColor}`, borderRadius: '8px', padding: '8px 16px', color: textColor }}
                  >
                    <option value="">All Languages</option>
                    {languages.map(lang => (
                      <option key={lang.code} value={lang.code}>{lang.name}</option>
                    ))}
                  </select>
                </div>
                
                {/* Sort By */}
                <div>
                  <label style={{ color: mutedColor, fontSize: '14px', marginBottom: '8px', display: 'block' }}>Sort By</label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    style={{ width: '100%', backgroundColor: inputBg, border: `1px solid ${borderColor}`, borderRadius: '8px', padding: '8px 16px', color: textColor }}
                  >
                    <option value="popularity.desc">Most Popular</option>
                    <option value="popularity.asc">Least Popular</option>
                    <option value="vote_average.desc">Highest Rated</option>
                    <option value="vote_average.asc">Lowest Rated</option>
                    <option value="release_date.desc">Newest First</option>
                    <option value="release_date.asc">Oldest First</option>
                  </select>
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
                <button
                  onClick={applyFilters}
                  style={{ backgroundColor: '#dc2626', color: 'white', padding: '8px 24px', borderRadius: '8px', fontWeight: 500, border: 'none', cursor: 'pointer' }}
                >
                  Apply Filters
                </button>
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    style={{ backgroundColor: cardBg, color: textColor, padding: '8px 24px', borderRadius: '8px', fontWeight: 500, border: 'none', cursor: 'pointer' }}
                  >
                    Clear All
                  </button>
                )}
              </div>
            </div>
          )}
          
          <p style={{ color: mutedColor, fontSize: '14px', marginTop: '8px' }}>
            Tip: Search for genres like "Action", "Anime", "Comedy", "Horror", "Sci-Fi"
          </p>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '64px' }}>
            <Loader2 style={{ width: '48px', height: '48px', color: '#dc2626', animation: 'spin 1s linear infinite' }} />
          </div>
        ) : searchType === 'genre' ? null : (
          <>
            <div style={{ marginBottom: '32px' }}>
              <p style={{ color: mutedColor }}>
                {query 
                  ? `Found ${results.length} results for "${query}"`
                  : hasActiveFilters
                    ? `Found ${results.length} filtered results`
                    : `Showing ${results.length} popular movies`
                }
              </p>
            </div>

            {results.length > 0 ? (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px' }}>
                  {results.map((movie, index) => (
                    <div 
                      key={`${movie.id}-${index}`}
                      style={{ animation: `fadeIn 0.5s ease-out ${index * 30}ms forwards`, opacity: 0 }}
                      ref={index === results.length - 1 ? lastElementRef : null}
                    >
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
                    Load More
                  </button>
                </div>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '64px' }}>
                <SearchIcon style={{ width: '64px', height: '64px', color: mutedColor, margin: '0 auto 16px' }} />
                <h2 style={{ fontSize: '24px', fontWeight: 700, color: textColor, marginBottom: '8px' }}>No results found</h2>
                <p style={{ color: mutedColor, marginBottom: '24px' }}>Try different keywords or adjust your filters</p>
                <button
                  onClick={() => { clearSearch(); clearFilters(); }}
                  style={{ color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px' }}
                >
                  Clear all filters
                </button>
              </div>
            )}
          </>
        )}

        <section style={{ marginTop: '48px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: 700, color: textColor, marginBottom: '24px' }}>Browse by Genre</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            {genres.map((genre) => (
              <Link
                key={genre.id}
                to={`/genre/${genre.id}`}
                style={{ backgroundColor: cardBg, padding: '8px 16px', borderRadius: '9999px', textDecoration: 'none' }}
              >
                <span style={{ color: textColor, textTransform: 'capitalize', fontWeight: 500 }}>{genre.name}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Search;
