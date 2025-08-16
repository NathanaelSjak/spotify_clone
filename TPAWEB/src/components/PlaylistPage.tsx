import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import BottomBar from './BottomBar';
import RightBar from './RightBar';
import Footer from './Footer';
import useStore from '../useStore';
import '../styles/PlaylistPage.css';

interface Track {
    id: number;
    title: string;
    artist: string;
    album: string;
    duration: string;
    img: string;
}

interface Playlist {
    id: number;
    title: string;
    creator: string;
    song_count: number;
    playlist_image: string;
    tracks: Track[];
    description: string;
}

const PlaylistPage: React.FC = () => {
    const { isRightBarOpen, isQueueOpen } = useStore();
    const { id } = useParams<{ id: string }>();
    const [playlist, setPlaylist] = useState<Playlist | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchPlaylistDetails = async () => {
            try {
                const response = await axios.get(`http://localhost:8080/playlist/${id}`);
                setPlaylist(response.data);
            } catch (error) {
                console.error('Error fetching playlist details:', error);
            }
        };

        fetchPlaylistDetails();
    }, [id]);

    if (!playlist) {
        return <div>Loading...</div>;
    }

    const handlePlayButtonClick = () => {
    };

    const handleDeletePlaylist = async () => {
        try {
            const response = await axios.delete(`http://localhost:8080/delplaylist/${id}`, {
                withCredentials: true,
            });
            if (response.status === 200) {
                navigate('/homepage');
            } else {
                console.log('Failed to delete playlist');
            }
        } catch (error) {
            console.error('Error deleting playlist:', error);
        }
    };

    const handleDeleteTrack = async (trackId: number) => {
        try {
            const response = await axios.delete(`http://localhost:8080/playlist/${id}/song/${trackId}`, {
                withCredentials: true,
            });
            if (response.status === 200) {
                setPlaylist((prevPlaylist) => {
                    if (prevPlaylist) {
                        const updatedTracks = prevPlaylist.tracks.filter(track => track.id !== trackId);
                        return { ...prevPlaylist, tracks: updatedTracks };
                    }
                    return prevPlaylist;
                });
            } else {
                console.log('Failed to delete song from playlist');
            }
        } catch (error) {
            console.error('Error deleting song from playlist:', error);
        }
    };

    return (
        <div className="playlist-page">
            <Sidebar />
            <div className={`main-content ${isRightBarOpen || isQueueOpen ? 'main-content-right-open' : ''}`}>
                <div className="top-bar-container">
                    <TopBar isRightBarOpen={isRightBarOpen} isQueueOpen={isQueueOpen} />
                </div>
                <div className="playlist-details">
                    <img src={`data:image/jpeg;base64,${playlist.playlist_image}`} alt={playlist.title} className="playlist-image" />
                    <div className="playlist-info">
                        <h1>{playlist.title}</h1>
                        <p>Created by {playlist.creator} • {playlist.song_count} songs</p>
                        {/* Display playlist description */}
                        <p className="playlist-description">{playlist.description}</p>
                        <div className="playlist-actions">
                            <button className="play-button" onClick={handlePlayButtonClick}>Play</button>
                            <button className="delete-playlist-button" onClick={handleDeletePlaylist}>Delete Playlist</button>
                        </div>
                    </div>
                </div>
                <div className="content">
                    <div className="track-list-section">
                        <ul className="track-list">
                            {playlist.tracks.map((track, index) => (
                                <li key={track.id} className="track-item">
                                    <span className="track-number">{index + 1}</span>
                                    <img src={`data:image/jpeg;base64,${track.img}`} alt={track.title} className="track-image" />
                                    <div className="track-info">
                                        <Link to={`/track/${track.id}`} className="track-name">{track.title}</Link>
                                        <span className="track-artist">{track.artist}</span>
                                    </div>
                                    <span className="track-album">{track.album}</span>
                                    <span className="track-duration">{track.duration}</span>
                                    <button onClick={() => handleDeleteTrack(track.id)} className="track-delete-button">Delete</button>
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
        </div>
    );
};

export default PlaylistPage;
