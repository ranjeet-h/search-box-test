/** biome-ignore-all assist/source/organizeImports: <explanation> */
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import './style.css';

// GitHub API endpoint
const GITHUB_API_URL = 'https://api.github.com/search/users?q=';

// Types
interface GitHubUser {
  login: string;
  avatar_url: string;
  id: number;
}

interface SearchResult {
  name: string;
  image: string;
  id: number;
}

interface ApiResponse {
  total_count: number;
  incomplete_results: boolean;
  items: GitHubUser[];
}

export default function App() {
  const [searchValue, setSearchValue] = useState<string>('');
  const [searchResults, setSearchResults] = useState<SearchResult[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [visibleCount, setVisibleCount] = useState<number>(20);
  const abortControllerRef = useRef<AbortController | null>(null);
  const searchCacheRef = useRef<Map<string, SearchResult[]>>(new Map());
  const imageLoadingRef = useRef<Set<string>>(new Set());
  const lastRequestTimeRef = useRef<number>(0);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Save search to history
  const addToSearchHistory = useCallback((term: string) => {
    if (term.trim() && term.length > 2) {
      setSearchHistory(prev => {
        const filtered = prev.filter(item => item !== term);
        return [term, ...filtered].slice(0, 5);
      });
    }
  }, []);

  // Load more results when scrolling
  const loadMoreResults = useCallback(() => {
    if (searchResults && visibleCount < searchResults.length) {
      setVisibleCount(prev => Math.min(prev + 20, searchResults.length));
    }
  }, [searchResults, visibleCount]);

  // Handle scroll to load more
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollHeight - scrollTop <= clientHeight + 50) {
      loadMoreResults();
    }
  }, [loadMoreResults]);

  // Optimized image loading
  const handleImageLoad = useCallback((src: string) => {
    imageLoadingRef.current.delete(src);
  }, []);

  const handleImageError = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.target as HTMLImageElement;
    target.src = `https://github.com/identicons/${target.alt.split(' ')[0]}.png`;
  }, []);

  // Memoized debounce function with caching and rate limiting
  const debouncedSearch = useMemo(
    () => {
      let timeoutId: ReturnType<typeof setTimeout> | null = null;
      
      return (searchTerm: string) => {
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
        
        timeoutId = setTimeout(async () => {
          if (!searchTerm.trim()) {
            setSearchResults(null);
            setIsLoading(false);
            setVisibleCount(20);
            return;
          }

          // Rate limiting - prevent too frequent requests
          const now = Date.now();
          if (now - lastRequestTimeRef.current < 500) {
            return;
          }
          lastRequestTimeRef.current = now;

          // Check cache first
          const cacheKey = searchTerm.trim().toLowerCase();
          if (searchCacheRef.current.has(cacheKey)) {
            const cachedResults = searchCacheRef.current.get(cacheKey);
            if (cachedResults) {
              setSearchResults(cachedResults);
            }
            setVisibleCount(20);
            return;
          }

          try {
            setIsLoading(true);
            
            // Cancel previous request
            if (abortControllerRef.current) {
              abortControllerRef.current.abort();
            }
            
            abortControllerRef.current = new AbortController();
            
            const response = await fetch(`${GITHUB_API_URL}${encodeURIComponent(searchTerm)}`, {
              signal: abortControllerRef.current.signal,
            });

            if (!response.ok) {
              throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data: ApiResponse = await response.json();
            
            const processedResults: SearchResult[] = data.items
              .map((item) => ({
                name: item.login,
                image: item.avatar_url,
                id: item.id,
              }))
              .sort((a, b) => a.id - b.id);

            // Cache the results
            searchCacheRef.current.set(cacheKey, processedResults);
            
            // Clean old cache entries if too many
            if (searchCacheRef.current.size > 50) {
              const keys = Array.from(searchCacheRef.current.keys());
              for (let i = 0; i < 25; i++) {
                searchCacheRef.current.delete(keys[i]);
              }
            }

            setSearchResults(processedResults);
            setVisibleCount(20);
            addToSearchHistory(searchTerm);
          } catch (error) {
            if (error instanceof Error && error.name === 'AbortError') {
              return;
            }
            console.error('Search error:', error);
            setSearchResults([]);
          } finally {
            setIsLoading(false);
            abortControllerRef.current = null;
          }
        }, 300);
      };
    },
    [addToSearchHistory]
  );

  // Effect to trigger search when searchValue changes
  useEffect(() => {
    debouncedSearch(searchValue);
  }, [searchValue, debouncedSearch]);

  // Memoized search handler
  const handleSearch = useCallback((value: string) => {
    setSearchValue(value);
  }, []);

  // Show search suggestions
  const showSuggestions = useMemo(() => {
    if (!searchValue || searchValue.length < 2 || searchResults !== null) {
      return null;
    }
    
    const filtered = searchHistory.filter(item => 
      item.toLowerCase().includes(searchValue.toLowerCase()) && item !== searchValue
    );
    
    if (filtered.length === 0) return null;

    return (
      <div className="suggestions">
        {filtered.map((suggestion) => (
          <button 
            key={suggestion} 
            type="button"
            className="suggestion-item"
            onClick={() => setSearchValue(suggestion)}
            onKeyDown={(e) => e.key === 'Enter' && setSearchValue(suggestion)}
          >
            {suggestion}
          </button>
        ))}
      </div>
    );
  }, [searchValue, searchHistory, searchResults]);

  // Virtual scrolling - only render visible items
  const renderResults = useMemo(() => {
    if (!searchResults) {
      return null;
    }

    if (searchResults.length === 0) {
      return <div className="result-item">No users found</div>;
    }

    const itemsToShow = searchResults.slice(0, visibleCount);

    return (
      <>
        {itemsToShow.map((item) => (
          <div key={item.id} className="result-item">
            <div className="image-container">
              <img
                src={item.image}
                alt={`${item.name} avatar`}
                className="avatar-image"
                loading="lazy"
                onLoad={() => handleImageLoad(item.image)}
                onError={handleImageError}
              />
            </div>
            <div className="name">{item.name}</div>
          </div>
        ))}
        {visibleCount < searchResults.length && (
          <button type="button" className="load-more" onClick={loadMoreResults} onKeyDown={(e) => e.key === 'Enter' && loadMoreResults()}>
            Load more ({searchResults.length - visibleCount} remaining)
          </button>
        )}
      </>
    );
  }, [searchResults, visibleCount, handleImageLoad, handleImageError, loadMoreResults]);

  const hasDropdown = showSuggestions || searchResults || isLoading;

  return (
    <div className={`search-container ${isLoading ? 'loading' : ''} ${hasDropdown ? 'has-dropdown' : ''}`}>
      <div className="input-wrapper">
        <input
          value={searchValue}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search GitHub users..."
          autoComplete="off"
          aria-label="Search GitHub users"
        />
        {isLoading && <div className="input-loading-spinner"></div>}
      </div>
      {showSuggestions}
      {(searchResults || isLoading) && (
        <div className="results" onScroll={handleScroll}>
          {isLoading ? (
            <div className="result-item loading-item">
              <div className="loading-spinner"></div>
              Searching users...
            </div>
          ) : (
            renderResults
          )}
        </div>
      )}
    </div>
  );
}


// debounce
// scrolling vertu
// caching
// 
