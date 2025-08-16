import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import useStore from '../useStore';
import '../styles/AlbumPage.css';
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
    listens: string;
}

interface Album {
    id: number;
    album_name: string;
    album_type: string;
    album_image: string;
    artist: string;
    artist_id: number;
    song_count: number;
    duration_count: string;
    tracks: Track[];
}

interface OtherAlbum {
    id: number;
    album_name: string;
    album_image: string;
}

interface Playlist {
    id: number;
    title: string;
}

const AlbumPage: React.FC = () => {
    const { isRightBarOpen, isQueueOpen, setCurrentTrack, toggleRightBar, setIsPlaying, isPlaying, currentTrack, addTrackToQueue } = useStore();
    const { id } = useParams<{ id: string }>();
    const [album, setAlbum] = useState<Album | null>(null);
    const [otherAlbums, setOtherAlbums] = useState<OtherAlbum[]>([]);
    const [playlists, setPlaylists] = useState<Playlist[]>([]);
    const [selectedTrackId, setSelectedTrackId] = useState<number | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        const fetchAlbumDetails = async () => {
            try {
                const response = await axios.get(`http://localhost:8080/album/${id}`);
                setAlbum(response.data);
                setOtherAlbums(response.data.other_albums);
            } catch (error) {
                console.error('Error fetching album details:', error);
            }
        };

        fetchAlbumDetails();
    }, [id]);

    useEffect(() => {
        const fetchPlaylists = async () => {
            try {
                const response = await axios.get('http://localhost:8080/playlists');
                setPlaylists(response.data);
            } catch (error) {
                console.error('Error fetching playlists:', error);
            }
        };

        fetchPlaylists();
    }, []);

    const handleAddToPlaylistClick = (trackId: number) => {
        setSelectedTrackId(trackId);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedTrackId(null);
    };

    const handleAddTrackToPlaylist = async (playlistId: number) => {
        if (selectedTrackId === null) return;

        try {
            console.log('Adding track to playlist:', selectedTrackId, playlistId);
            const response = await axios.post(`http://localhost:8080/playlists/${playlistId}/tracks`, {
                songId: selectedTrackId,
            });

            if (response.status === 200) {
                console.log('Track added to playlist successfully');
                alert('Track added to playlist successfully!');
                handleCloseModal();
            } else {
                console.error('Failed to add track to playlist:', response.data);
                alert('Failed to add track to playlist.');
            }
        } catch (error) {
            console.error('Error adding track to playlist:', error);
            alert('Failed to add track to playlist.');
        }
    };

    const handleAddToQueue = async (track: Track) => {
        try {
            await axios.post(`http://localhost:8080/queue/${track.id}`, {}, { withCredentials: true });
            addTrackToQueue({
                id: track.id,
                name: track.title,
                artist: album?.artist || '',
                artist_id: album?.artist_id || 0,
                album: album?.album_name || '',
                duration: track.duration,
                img: album?.album_image || '',
                listens: parseInt(track.listens, 10),
                audioSrc: `http://localhost:8080/audio/stream/${track.id}`,
                albumId: album?.id || 0,
                description: ''
            });
            alert('Track added to queue successfully!');
        } catch (error) {
            console.error('Error adding track to queue:', error);
            alert('Failed to add track to queue.');
        }
    };

    const handlePlayButtonClick = () => {
        if (album && album.tracks.length > 0) {
            const firstTrack = album.tracks[0];
            setCurrentTrack({
                id: firstTrack.id,
                name: firstTrack.title,
                artist: album.artist,
                artist_id: album.artist_id,
                album: album.album_name,
                duration: firstTrack.duration,
                img: album.album_image,
                listens: parseInt(firstTrack.listens, 10),
                audioSrc: `http://localhost:8080/audio/stream/${firstTrack.id}`,
                albumId: album.id,
                description: ''
            });
            setIsPlaying(true);
            if (!isRightBarOpen) toggleRightBar();
        }
    };

    const handleTrackPlay = (track: Track) => {
        setCurrentTrack({
            id: track.id,
            name: track.title,
            artist: album?.artist || '',
            artist_id: album?.artist_id || 0,
            album: album?.album_name || '',
            duration: track.duration,
            img: album?.album_image || '',
            listens: parseInt(track.listens, 10),
            audioSrc: `http://localhost:8080/audio/stream/${track.id}`,
            albumId: album?.id || 0,
            description: ''
        });
        setIsPlaying(true);
        if (!isRightBarOpen) toggleRightBar();
    };

    if (!album) {
        return <div>Loading...</div>;
    }

    return (
        <div className="album-page">
            <Sidebar />
            <div className={`main-content ${isRightBarOpen || isQueueOpen ? 'main-content-right-open' : ''}`}>
                <div className="top-bar-container">
                    <TopBar isRightBarOpen={isRightBarOpen} isQueueOpen={isQueueOpen} />
                </div>
                <div className="album-details">
                    <img src={`data:image/jpeg;base64,${album.album_image}`} alt={album.album_name} className="album-image" />
                    <div className="album-info">
                        <h1>{album.album_name}</h1>
                        <p>
                            {album.album_type} •{' '}
                            <Link to={`/artist/${album.artist_id}`} className="artist-link">
                                {album.artist}
                            </Link>{' '}
                            • {album.song_count} songs • {album.duration_count}
                        </p>
                        <button className="play-button" onClick={handlePlayButtonClick}>
                            {isPlaying ? 'Pause' : 'Play'}
                        </button>
                    </div>
                </div>
                <div className="content">
                    <div className="track-list-section">
                        <h2>Track List</h2>
                        <ul className="track-list">
                            {album.tracks.map((track) => (
                                <li key={track.id} className="track-item">
                                    <img src={`data:image/jpeg;base64,${album.album_image}`} alt={track.title} className="track-image" />
                                    <div className="track-info">
                                        <Link to={`/track/${track.id}`} className="track-name">{track.title}</Link>
                                        <span>{track.duration}</span>
                                    </div>
                                    <div className="track-listens">
                                        <span>{track.listens}</span>
                                    </div>
                                    <button className="track-play-button" onClick={() => handleTrackPlay(track)}>
                                        {currentTrack?.id === track.id && isPlaying ? 'Pause' : 'Play'}
                                    </button>
                                    <button className="add-to-playlist-button" onClick={() => handleAddToPlaylistClick(track.id)}>+</button>
                                    <button className="add-to-queue-button" onClick={() => handleAddToQueue(track)}>
                                        Add to Queue
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="other-albums-section">
                        <h2>More by {album.artist}</h2>
                        <div className="album-grid">
                            {otherAlbums.map((otherAlbum) => (
                                <Link to={`/album/${otherAlbum.id}`} key={otherAlbum.id} className="album-item-link">
                                    <div className="album-item">
                                        <img src={`data:image/jpeg;base64,${otherAlbum.album_image}`} alt={otherAlbum.album_name} className="album-image" />
                                        <p>{otherAlbum.album_name}</p>
                                    </div>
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
            {isQueueOpen && <Queue />}
            {isModalOpen && (
                <div className="modal">
                    <div className="modal-content">
                        <span className="close-button" onClick={handleCloseModal}>&times;</span>
                        <h2>Select Playlist</h2>
                        <ul className="playlist-list">
                            {playlists.map((playlist) => (
                                <li key={playlist.id} className="playlist-item" onClick={() => handleAddTrackToPlaylist(playlist.id)}>
                                    {playlist.title}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AlbumPage;
