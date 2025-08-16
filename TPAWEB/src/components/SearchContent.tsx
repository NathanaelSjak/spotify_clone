// components/SearchContent.tsx

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/SearchContent.css';
import { useDebounce } from '../utils/debounce';
import { useNavigate } from 'react-router-dom'; // Import useNavigate for navigation

interface Song {
    id: number;
    title: string;
    albumImage: string;
}

interface Artist {
    id: number;
    name: string;
    profileImage: string;
}

interface Album {
    id: number;
    name: string;
    coverImage: string;
}

interface RecentSearch {
    id: number;
    name?: string;
    title?: string;
    image?: string;
    albumImage?: string;
    profileImage?: string;
    coverImage?: string;
    type: 'song' | 'artist' | 'album' | 'playlist';
}

interface SearchResult {
    topResult: any;
    songs: Song[];
    artists: Artist[];
    albums: Album[];
}

const SearchContent: React.FC = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([]);
    const [searchResults, setSearchResults] = useState<SearchResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate(); // Initialize useNavigate for navigation

    // Use the custom debounce hook
    const debouncedQuery = useDebounce(searchQuery, 300);

    // Load recent searches from localStorage when the component mounts
    useEffect(() => {
        const storedSearches = localStorage.getItem('recentSearches');
        if (storedSearches) {
            setRecentSearches(JSON.parse(storedSearches));
        }
    }, []);

    useEffect(() => {
        if (debouncedQuery) {
            fetchSearchResults(debouncedQuery);
        } else {
            setSearchResults(null);
        }
    }, [debouncedQuery]);

    const fetchSearchResults = async (query: string) => {
        try {
            setIsLoading(true);
            const response = await axios.get<SearchResult>(`http://localhost:8080/search?q=${query}`);
            setSearchResults(response.data);
            setError(null);
        } catch (err) {
            setError('Failed to fetch search results');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSearchQuery(event.target.value);
    };

    const handleRecentSearchClick = (search: any) => {
        setSearchQuery(search.name || search.title || search.query);
        navigateToSearchResult(search);
    };

    const navigateToSearchResult = (search: any) => {
        if (search.type === 'song') {
            navigate(`/track/${search.id}`);
        } else if (search.type === 'artist') {
            navigate(`/artist/${search.id}`);
        } else if (search.type === 'album') {
            navigate(`/album/${search.id}`);
        } else if (search.type === 'playlist') {
            navigate(`/playlist/${search.id}`);
        }
    };

    const updateRecentSearches = (search: any) => {
        setRecentSearches((prevSearches) => {
            const existingIndex = prevSearches.findIndex((s) => s.id === search.id && s.type === search.type);

            if (existingIndex !== -1) {
                const updatedSearches = [...prevSearches];
                updatedSearches.splice(existingIndex, 1);
                updatedSearches.unshift(search);
                localStorage.setItem('recentSearches', JSON.stringify(updatedSearches));
                return updatedSearches;
            } else {
                const updatedSearches = [search, ...prevSearches].slice(0, 5);
                localStorage.setItem('recentSearches', JSON.stringify(updatedSearches));
                return updatedSearches;
            }
        });
    };
    const handleBrowseAllClick = () => {
        navigate('/browse-all-music');
    };

    return (
        <div className="search-content">
            <input
                type="text"
                placeholder="Search for music..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="search-input"
            />
            <div className="recent-searches">
                <h2>Recent Searches</h2>
                <div className="recent-searches-list">
                    {recentSearches.map((search, index) => (
                        <div
                            key={index}
                            className="recent-search-item"
                            onClick={() => handleRecentSearchClick(search)}
                        >
                            <img src={search.image || search.albumImage || search.profileImage || search.coverImage} alt={search.name || search.title} />
                            <span>{search.name || search.title}</span>
                        </div>
                    ))}
                </div>
            </div>
            <div className="search-results">
                <h2>Search Results</h2>
                {isLoading && <p>Loading...</p>}
                {error && <p className="error-message">{error}</p>}
                {searchResults ? (
                    <div className="search-results-list">
                        <h3>Top Result</h3>
                        {searchResults.topResult && (
                            <div
                                className="search-result-item"
                                onClick={() => {
                                    updateRecentSearches(searchResults.topResult.data);
                                    navigateToSearchResult(searchResults.topResult.data);
                                }}
                            >
                                <img src={searchResults.topResult.data.albumImage || searchResults.topResult.data.profileImage || searchResults.topResult.data.coverImage} alt={searchResults.topResult.data.title || searchResults.topResult.data.name} />
                                <span>{searchResults.topResult.data.title || searchResults.topResult.data.name}</span>
                            </div>
                        )}

                        <h3>Songs</h3>
                        {searchResults.songs?.map((song, index) => (
                            <div
                                key={index}
                                className="search-result-item"
                                onClick={() => {
                                    updateRecentSearches({ ...song, type: 'song' });
                                    navigateToSearchResult({ ...song, type: 'song' });
                                }}
                            >
                                <img src={song.albumImage} alt={song.title} />
                                <span>{song.title}</span>
                            </div>
                        ))}

                        <h3>Artists</h3>
                        {searchResults.artists?.map((artist, index) => (
                            <div
                                key={index}
                                className="search-result-item"
                                onClick={() => {
                                    updateRecentSearches({ ...artist, type: 'artist' });
                                    navigateToSearchResult({ ...artist, type: 'artist' });
                                }}
                            >
                                <img src={artist.profileImage} alt={artist.name} />
                                <span>{artist.name}</span>
                            </div>
                        ))}

                        <h3>Albums</h3>
                        {searchResults.albums?.map((album, index) => (
                            <div
                                key={index}
                                className="search-result-item"
                                onClick={() => {
                                    updateRecentSearches({ ...album, type: 'album' });
                                    navigateToSearchResult({ ...album, type: 'album' });
                                }}
                            >
                                <img src={album.coverImage} alt={album.name} />
                                <span>{album.name}</span>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p>No results found.</p>
                )}
            </div>
            <button className="browse-all-button" onClick={handleBrowseAllClick}>
                Browse all Music
            </button>
        </div>
    );
};

export default SearchContent;
