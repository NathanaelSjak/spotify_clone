import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import useStore from '../useStore';
import '../styles/Queue.css';

const Queue: React.FC = () => {
    const { toggleQueue, queue, setQueue, removeTrackFromQueue, clearQueue } = useStore();
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        fetchQueue();
    }, []);

    const fetchQueue = async () => {
        try {
            const response = await axios.get('http://localhost:8080/queue', { withCredentials: true });
            const queueData = response.data.queue.map((trackJson: string) => JSON.parse(trackJson));
            setQueue(queueData);
        } catch (error) {
            console.error('Error fetching queue:', error);
            setErrorMessage('Failed to load queue.');
        }
    };

    const handleRemoveFromQueue = async (trackId: number) => {
        try {
            await axios.delete(`http://localhost:8080/queue/${trackId}`, { withCredentials: true });
            removeTrackFromQueue(trackId);
        } catch (error) {
            console.error('Error removing track from queue:', error);
            setErrorMessage('Failed to remove track from queue.');
        }
    };

    const handleClearQueue = async () => {
        try {
            await axios.delete('http://localhost:8080/queue', { withCredentials: true });
            clearQueue();
        } catch (error) {
            console.error('Error clearing queue:', error);
            setErrorMessage('Failed to clear queue.');
        }
    };

    return (
        <div className="queue-bar">
            <div className="queue-header">
                <h3>Queue</h3>
                <button className="queue-close-button" onClick={toggleQueue}>×</button>
            </div>
            <div className="queue-content">
                {errorMessage && <p className="error-message">{errorMessage}</p>}
                {queue.length === 0 ? (
                    <p className="queue-empty">Queue is empty.</p>
                ) : (
                    queue.map((track) => (
                        <div key={track.id} className="queue-item">
                            <img src={track.img ? `data:image/jpeg;base64,${track.img}` : "/path/to/album/image.jpg"} alt={track.name} className="queue-album-image" />
                            <div className="queue-song-details">
                                <Link to={`/track/${track.id}`} className="track-link">
                                    <p>{track.name}</p>
                                </Link>
                                <p>{track.artist}</p>
                            </div>
                            <button className="remove-button" onClick={() => handleRemoveFromQueue(track.id)}>Remove</button>
                        </div>
                    ))
                )}
                <button className="clear-queue-button" onClick={handleClearQueue}>Clear Queue</button>
            </div>
        </div>
    );
};

export default Queue;
