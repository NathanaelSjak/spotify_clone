import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import BottomBar from './BottomBar';
import RightBar from './RightBar';
import Footer from './Footer';
import useStore from '../useStore';
import '../styles/ArtistPage.css';

interface Track {
    id: number;
    name: string;
    img: string;
    listens: string;
    duration: string;
}

interface Album {
    id: number;
    name: string;
    img: string;
}

interface Playlist {
    id: number;
    name: string;
    img: string;
}

interface ArtistDetails {
    backgroundImage: string;
    name: string;
    monthlyListeners: number;
}

const ArtistPage: React.FC = () => {
    const { isRightBarOpen, isQueueOpen } = useStore();
    const { id } = useParams<{ id: string }>();
    const [artistDetails, setArtistDetails] = useState<ArtistDetails | null>(null);
    const [popularTracks, setPopularTracks] = useState<Track[]>([]);
    const [discography, setDiscography] = useState<Album[]>([]);
    const [featuredPlaylists, setFeaturedPlaylists] = useState<Playlist[]>([]);
    const [isFollowing, setIsFollowing] = useState<boolean>(false);

    useEffect(() => {
        const fetchArtistDetails = async () => {
            try {
                const response = await axios.get(`http://localhost:8080/artist/${id}/details`);
                setArtistDetails(response.data);
            } catch (error) {
                console.error('Error fetching artist details:', error);
            }
        };

        const fetchPopularTracks = async () => {
            try {
                const response = await axios.get(`http://localhost:8080/artist/${id}/popular-tracks`);
                setPopularTracks(response.data.popularTracks);
            } catch (error) {
                console.error('Error fetching popular tracks:', error);
            }
        };

        const fetchDiscography = async () => {
            try {
                const response = await axios.get(`http://localhost:8080/artist/${id}/discography`);
                setDiscography(response.data.discography);
            } catch (error) {
                console.error('Error fetching discography:', error);
            }
        };

        const fetchFeaturedPlaylists = async () => {
            try {
                const response = await axios.get(`http://localhost:8080/artist/${id}/featured-playlists`);
                setFeaturedPlaylists(response.data.featuredPlaylists);
            } catch (error) {
                console.error('Error fetching featured playlists:', error);
            }
        };

        const checkIfFollowing = async () => {
            try {
                const response = await axios.get(`http://localhost:8080/artist/${id}/is-following`, {
                    withCredentials: true,
                });
                setIsFollowing(response.data.isFollowing);
            } catch (error) {
                console.error('Error checking follow status:', error);
            }
        };

        fetchArtistDetails();
        fetchPopularTracks();
        fetchDiscography();
        fetchFeaturedPlaylists();
        checkIfFollowing();
    }, [id]);

    const handleFollow = async () => {
        try {
            const response = await axios.post(`http://localhost:8080/artist/${id}/follow`, {}, { withCredentials: true });
            if (response.status === 200) {
                setIsFollowing(true);
            }
        } catch (error) {
            console.error('Error following artist:', error);
        }
    };

    const handleUnfollow = async () => {
        try {
            const response = await axios.post(`http://localhost:8080/artist/${id}/unfollow`, {}, { withCredentials: true });
            if (response.status === 200) {
                setIsFollowing(false);
            }
        } catch (error) {
            console.error('Error unfollowing artist:', error);
        }
    };

    if (!artistDetails) {
        return <div>Loading...</div>;
    }

    return (
        <div className="artist-page">
            <Sidebar />
            <div className={`main-content ${isRightBarOpen || isQueueOpen ? 'main-content-right-open' : ''}`}>
                <div className="top-bar-container">
                    <TopBar isRightBarOpen={isRightBarOpen} isQueueOpen={isQueueOpen} />
                </div>
                <div className="artist-details" style={{ backgroundImage: `url(data:image/jpeg;base64,${artistDetails.backgroundImage})` }}>
                    <div className="artist-info">
                        <h1>{artistDetails.name}</h1>
                        <p>{artistDetails.monthlyListeners} monthly listeners</p>
                        <div className="artist-actions">
                            <button className="play-button">Play</button>
                            {isFollowing ? (
                                <button className="follow-button" onClick={handleUnfollow}>Unfollow</button>
                            ) : (
                                <button className="follow-button" onClick={handleFollow}>Follow</button>
                            )}
                        </div>
                    </div>
                </div>
                <div className="content">
                    <div className="popular-section">
                        <h2>Popular</h2>
                        <ul className="track-list">
                            {popularTracks.map((track) => (
                                <li key={track.id} className="track-item">
                                    <img src={`data:image/jpeg;base64,${track.img}`} alt={track.name} />
                                    <div className="track-info">
                                        <p>{track.name}</p>
                                        <span>{track.duration}</span>
                                    </div>
                                    <div className="track-listens">
                                        <span>{track.listens}</span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                        <a href="/track" className="see-more-button">See More</a>
                    </div>

                    <div className="discography-section">
                        <h2>Discography</h2>
                        <div className="discography-filters">
                            <button>Popular Releases</button>
                            <button>Albums</button>
                            <button>Singles and EPs</button>
                        </div>
                        <div className="album-grid">
                            {discography.map((album) => (
                                <Link to={`/album/${album.id}`} key={album.id} className="album-item">
                                    <img src={`data:image/jpeg;base64,${album.img}`} alt={album.name} />
                                    <p>{album.name}</p>
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div className="featured-playlists">
                        <h2>Featured Playlists</h2>
                        <div className="playlist-grid">
                            {featuredPlaylists.map((playlist) => (
                                <Link to={`/playlist/${playlist.id}`} key={playlist.id} className="playlist-item">
                                    <img src={`data:image/jpeg;base64,${playlist.img}`} alt={playlist.name} />
                                    <p>{playlist.name}</p>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
                <Footer />
            </div>
            <div className="bottom-bar-container">
                <BottomBar />
            </div>
            {isRightBarOpen && <RightBar />}
        </div>
    );
};

export default ArtistPage;
