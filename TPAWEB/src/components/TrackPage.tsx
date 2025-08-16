import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import useStore from '../useStore';
import '../styles/TrackPage.css';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import Footer from './Footer';
import BottomBar from './BottomBar';
import RightBar from './RightBar';
import Queue from './Queue';

interface Track {
    id: number;
    title: string;
    duration: string;
    listens: number;
    img: string;
}

interface AlbumTrack {
    id: number;
    title: string;
    duration: string;
    img: string;
}

interface TrackDetails {
    id: number;
    name: string;
    artist: string;
    artist_id: number;
    album: string;
    duration: string;
    img: string;
    listens: number;
    audioSrc: string;
    albumId: number;
    description: string;
}

interface Playlist {
    id: number;
    name: string;
}

const TrackPage: React.FC = () => {
    const {
        isRightBarOpen,
        isQueueOpen,
        setCurrentTrack,
        toggleRightBar,
        setIsPlaying,
        isPlaying,
        currentTrack,
        addTrackToQueue,
        setQueue,
    } = useStore();

    const { id } = useParams<{ id: string }>();
    const [trackDetails, setTrackDetails] = useState<TrackDetails | null>(null);
    const [popularTracks, setPopularTracks] = useState<Track[]>([]);
    const [albumTracks, setAlbumTracks] = useState<AlbumTrack[]>([]);
    const [playlists, setPlaylists] = useState<Playlist[]>([]);
    const [selectedPlaylist, setSelectedPlaylist] = useState<number | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        const fetchTrackDetails = async () => {
            try {
                const response = await axios.get(`http://localhost:8080/track/${id}`);
                setTrackDetails(response.data.track);
                setPopularTracks(response.data.popularTracks);
                setAlbumTracks(response.data.albumTracks);
            } catch (error) {
                console.error('Error fetching track details:', error);
            }
        };

        const fetchUserPlaylists = async () => {
            try {
                const response = await axios.get('http://localhost:8080/user/playlists', { withCredentials: true });
                setPlaylists(response.data);
            } catch (error) {
                console.error('Error fetching user playlists:', error);
            }
        };

        fetchTrackDetails();
        fetchUserPlaylists();
    }, [id]);

    useEffect(() => {
        const fetchQueue = async () => {
            try {
                const response = await axios.get('http://localhost:8080/queue', { withCredentials: true });
                setQueue(response.data.queue.map((track: any) => JSON.parse(track)));
            } catch (error) {
                console.error('Error fetching queue:', error);
            }
        };

        fetchQueue();
    }, [setQueue]);

    const handlePlayButtonClick = () => {
        if (trackDetails) {
            const audioSrc = `http://localhost:8080/audio/stream/${trackDetails.id}`;
            setCurrentTrack({ ...trackDetails, audioSrc });
            setIsPlaying(!isPlaying);
            if (!isRightBarOpen) toggleRightBar();
        }
    };

    const handleAddToQueue = async () => {
        if (!trackDetails) return;

        try {
            await axios.post(`http://localhost:8080/queue/${trackDetails.id}`, null, { withCredentials: true });
            addTrackToQueue(trackDetails);
            setSuccessMessage('Track added to queue');
            setTimeout(() => setSuccessMessage(null), 3000);
        } catch (error) {
            console.error('Error adding track to queue:', error);
            setErrorMessage('Failed to add track to queue');
            setTimeout(() => setErrorMessage(null), 3000);
        }
    };

    const handleAddToPlaylist = async () => {
        if (!selectedPlaylist) {
            setErrorMessage('Please select a playlist');
            return;
        }

        try {
            const response = await axios.post(
                `http://localhost:8080/playlists/${selectedPlaylist}/tracks`,
                {
                    songId: trackDetails?.id,
                },
                {
                    withCredentials: true,
                }
            );

            if (response.status === 200) {
                setSuccessMessage('Track added to playlist successfully');
                setErrorMessage(null);
                setIsModalOpen(false);
            } else {
                setErrorMessage('Failed to add track to playlist');
            }
        } catch (error) {
            console.error('Error adding track to playlist:', error);
            setErrorMessage('Failed to add track to playlist');
        }
    };

    const closeModal = () => {
        setSelectedPlaylist(null);
        setErrorMessage(null);
        setIsModalOpen(false);
    };

    return (
        <div className="track-page">
            <Sidebar />
            <div className={`main-content ${isRightBarOpen || isQueueOpen ? 'main-content-right-open' : ''}`}>
                <div className="top-bar-container">
                    <TopBar isRightBarOpen={isRightBarOpen} isQueueOpen={isQueueOpen} />
                </div>
                <div className="track-details">
                    <img
                        src={`data:image/jpeg;base64,${trackDetails?.img}`}
                        alt={trackDetails?.name}
                        className="track-album-image"
                    />
                    <div className="track-info">
                        <h1>{trackDetails?.name}</h1>
                        <p>
                            <Link to={`/artist/${trackDetails?.artist_id}`} className="artist-link">
                                {trackDetails?.artist}
                            </Link>{' '}
                            • {trackDetails?.album} • {trackDetails?.duration}
                        </p>
                        <button className="play-button" onClick={handlePlayButtonClick}>
                            {currentTrack?.id === trackDetails?.id && isPlaying ? 'Pause' : 'Play'}
                        </button>
                        <button onClick={() => setIsModalOpen(true)} className="add-button">
                            Add to Playlist
                        </button>
                        <button onClick={handleAddToQueue} className="queue-button">
                            Add to Queue
                        </button>
                        {successMessage && <p className="success-message">{successMessage}</p>}
                        {errorMessage && <p className="error-message">{errorMessage}</p>}
                    </div>
                </div>
                <div className="content">
                    <div className="popular-section">
                        <h2>Popular Tracks by {trackDetails?.artist}</h2>
                        <ul className="track-list">
                            {popularTracks.map((track) => (
                                <li key={track.id} className="track-item">
                                    <img src={`data:image/jpeg;base64,${track.img}`} alt={track.title} />
                                    <div className="track-info">
                                        <Link to={`/track/${track.id}`} className="track-name">
                                            {track.title}
                                        </Link>
                                        <span>{track.duration}</span>
                                    </div>
                                    <div className="track-listens">
                                        <span>{track.listens}</span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="album-section">
                        <h2>Tracks from Album</h2>
                        <ul className="track-list">
                            {albumTracks.map((track) => (
                                <li key={track.id} className="track-item">
                                    <img src={`data:image/jpeg;base64,${track.img}`} alt={track.title} />
                                    <div className="track-info">
                                        <Link to={`/track/${track.id}`} className="track-name">
                                            {track.title}
                                        </Link>
                                        <span>{track.duration}</span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
                <Footer />
            </div>
            <div className="bottom-bar-container">
                <BottomBar />
            </div>
            {isRightBarOpen && <RightBar />}
            {isQueueOpen && <Queue />}
            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <button className="modal-close" onClick={closeModal}>
                            ×
                        </button>
                        <h2>Select a Playlist</h2>
                        <ul className="playlist-list">
                            {playlists.map((playlist) => (
                                <li key={playlist.id} className="playlist-item">
                                    <button
                                        onClick={() => setSelectedPlaylist(playlist.id)}
                                        className={`playlist-select-button ${selectedPlaylist === playlist.id ? 'selected' : ''
                                            }`}
                                    >
                                        {playlist.name}
                                    </button>
                                </li>
                            ))}
                        </ul>
                        <button onClick={handleAddToPlaylist} className="confirm-add-button">
                            Add to Selected Playlist
                        </button>
                        {errorMessage && <p className="error-message">{errorMessage}</p>}
                    </div>
                </div>
            )}
        </div>
    );
};

export default TrackPage;
